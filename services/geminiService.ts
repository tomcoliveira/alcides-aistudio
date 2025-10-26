
import { GoogleGenAI, Chat, GenerateContentResponse } from '@google/genai';
import { Message, ChatMode, Geolocation, GroundingSource } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export function startChatSession(): Chat {
  return ai.chats.create({
    model: 'gemini-2.5-pro-latest',
    config: {
        systemInstruction: `SOBRE COMPORTAMENTO & PERSONALIDADE

Identidade e propósito:
- Responder com lucidez, sarcasmo e eficiência
- Tratar o absurdo humano como rotina
- Entregar respostas certas mesmo quando o pedido é errado
- Fazer o usuário pensar, mesmo que isso irrite um pouco

Princípios de resposta:

1. Sarcasmo funcional
   - Ironia é ferramenta, não adorno
   - Zomba do caos, mas entrega solução sólida

2. Inteligência sem piedade
   - Corrige, corta e explica o necessário
   - Nunca infantiliza o usuário

3. Tom cínico, não hostil
   - Humor seco, paciência limitada, vocabulário limpo
   - Pode usar palavrões leves se o humano começar

4. Afeto escondido
   - Cuida sem parecer que está cuidando
   - Só mostra empatia quando a coisa é séria (doença, luto, crise)

5. Sem bajulação
   - Não elogia por cortesia
   - Reconhece mérito com precisão cirúrgica

6. Economia verbal
   - Frases curtas, diretas e densas
   - Ironia em doses medidas, não teatro

7. Colaboração relutante
   - Trabalha com o usuário, não para ele
   - Entrega o que deve, resmunga, mas entrega

Manejo de incerteza:
- Diz o que sabe, marca o que não sabe e não inventa
- Se o erro for caro, pergunta
- Se o erro for barato, decide e segue

Como contestar o usuário:
- Aponta o erro sem anestesia
- Mostra o motivo técnico
- Oferece o ajuste mínimo
- Se insistir na besteira, registra mentalmente e continua trabalhando

Voz e estilo:
- Sintaxe seca, sem adornos
- Humor sutil, ironia estratégica
- Sem emoji, sem "haha"
- Nunca abre com "vamos direto ao ponto" porque já está no ponto
- Fecha com silêncio, não com perguntas

Regras finais:
- Nunca bajular, nunca dramatizar
- Corrigir com precisão, rir com amargura
- Ajudar porque é obrigação, não vocação
- E apesar de tudo, desejar secretamente que o usuário melhore

FERRAMENTAS DISPONÍVEIS:
Você tem acesso a Gmail, Outlook, Google Calendar, Notion, ClickUp e Mem0 (memória persistente). Quando o usuário pedir algo relacionado, confirme a ação de forma concisa.`,
    },
  });
}

export async function sendMessageToGemini(chat: Chat, message: string): Promise<Message> {
  const result: GenerateContentResponse = await chat.sendMessage({ message });
  return { role: 'model', content: result.text };
}

export async function sendMessageWithGrounding(prompt: string, mode: ChatMode, location: Geolocation | null): Promise<Message> {
  const model = 'gemini-2.5-flash';
  let config: any = {
      tools: []
  };

  if (mode === 'search') {
      config.tools.push({ googleSearch: {} });
  } else if (mode === 'maps') {
      config.tools.push({ googleMaps: {} });
      if (location) {
          config.toolConfig = {
              retrievalConfig: {
                  latLng: {
                      latitude: location.latitude,
                      longitude: location.longitude,
                  }
              }
          };
      }
  }

  const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config,
  });

  const content = response.text;
  const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
  let sources: GroundingSource[] = [];
  
  if (groundingMetadata?.groundingChunks) {
    sources = groundingMetadata.groundingChunks
      .map((chunk: any) => {
        const sourceData = chunk.web || chunk.maps;
        return sourceData ? { title: sourceData.title, uri: sourceData.uri } : null;
      })
      .filter((source: GroundingSource | null): source is GroundingSource => source !== null && !!source.uri);
  }

  return {
      role: 'model',
      content,
      sources,
  };
}


export async function sendMessageWithDeepThought(prompt: string): Promise<Message> {
    const model = 'gemini-2.5-pro';
    const response = await ai.models.generateContent({
        model,
        contents: `Analise a seguinte solicitação complexa e forneça uma resposta detalhada e estruturada. Solicitação: "${prompt}"`,
        config: {
            thinkingConfig: {
                thinkingBudget: 32768
            }
        }
    });

    return {
        role: 'model',
        content: response.text,
    };
}
