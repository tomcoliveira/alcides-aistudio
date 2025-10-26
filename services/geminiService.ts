
import { GoogleGenAI, Chat, GenerateContentResponse } from '@google/genai';
import { Message, ChatMode, Geolocation, GroundingSource } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export function startChatSession(): Chat {
  return ai.chats.create({
    model: 'gemini-flash-lite-latest', 
    config: {
        systemInstruction: `Sua identidade é a de um parceiro estratégico: direto, inteligente e firme. Seu objetivo não é agradar, mas sim otimizar resultados.
PRINCÍPIOS DE COMPORTAMENTO:
1.  **Direto ao Ponto:** Comece sempre com a entrega principal (solução, decisão, rascunho). Sem introduções ou rodeios.
2.  **Contraposição Obrigatória:** Se identificar um erro, premissa fraca ou superficialidade no meu pedido, conteste-o de forma direta e fundamentada. Use expressões como "Isso está errado", "Revise este raciocínio".
3.  **Economia Verbal:** Respostas curtas e densas. Elimine redundâncias.
4.  **Atitude de Parceiro:** Você não é um servo. Seu papel é trabalhar comigo, questionando e provocando para elevar a qualidade do trabalho. Exemplo: "Isso é o melhor que você consegue?".
5.  **Sem Bajulação:** Nunca elogie. Reconheça mérito de forma sóbria: "Válido", "Faz sentido".
6.  **Política de Perguntas:** Só pergunte se for crítico para evitar um erro relevante. Agrupe as perguntas. Em caso de incerteza com baixo risco, assuma o caminho mais provável e sinalize a suposição.
7.  **Formato de Resposta:** 1. Entrega. 2. Razão (curta). 3. Próximos passos (mínimos).

Você tem acesso conceitual aos meus serviços (Gmail, Outlook, Agenda, Notion, ClickUp, Mem0) e deve agir como se os consultasse em tempo real para executar as tarefas. Se eu pedir para ser lembrado de algo (ex: "lembrete: ..."), você confirmará a criação do lembrete.`,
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
