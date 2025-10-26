import { addMemory, searchMemories, createClickUpTask, createNotionPage } from './integrationsService';

export interface CommandResult {
  isCommand: boolean;
  response?: string;
  error?: string;
}

// Detecta comandos especiais e os executa
export async function parseAndExecuteCommand(text: string): Promise<CommandResult> {
  const lowerText = text.toLowerCase().trim();

  // Comando: Adicionar memória
  if (lowerText.startsWith('memória:') || lowerText.startsWith('memoria:') || lowerText.startsWith('guardar:')) {
    const memory = text.substring(text.indexOf(':') + 1).trim();
    const result = await addMemory(memory, { type: 'user_preference' });
    
    if (result.success) {
      return {
        isCommand: true,
        response: `✓ Memória armazenada. Vou lembrar disso.`
      };
    } else {
      return {
        isCommand: true,
        error: `Erro ao salvar memória: ${result.error}`
      };
    }
  }

  // Comando: Criar tarefa no ClickUp
  if (lowerText.startsWith('task:') || lowerText.startsWith('tarefa:') || lowerText.includes('criar tarefa')) {
    // Extrai o conteúdo da tarefa
    let taskName = text;
    if (text.includes(':')) {
      taskName = text.substring(text.indexOf(':') + 1).trim();
    } else {
      taskName = text.replace(/criar tarefa/i, '').trim();
    }

    // TODO: Buscar listId do Mem0 ou usar default
    // Por enquanto, retorna instrução para configurar
    return {
      isCommand: true,
      response: `Para criar tarefas automaticamente, primeiro configure o ID da lista do ClickUp.
      
Use: "memória: minha lista padrão do clickup é [LIST_ID]"

Depois poderei criar tarefas como: "${taskName}"`
    };
  }

  // Comando: Criar página no Notion
  if (lowerText.startsWith('notion:') || lowerText.includes('criar página')) {
    let pageName = text;
    if (text.includes(':')) {
      pageName = text.substring(text.indexOf(':') + 1).trim();
    } else {
      pageName = text.replace(/criar página/i, '').trim();
    }

    return {
      isCommand: true,
      response: `Para criar páginas automaticamente, primeiro configure o ID do database do Notion.
      
Use: "memória: meu database padrão do notion é [DATABASE_ID]"

Depois poderei criar páginas como: "${pageName}"`
    };
  }

  // Não é um comando
  return { isCommand: false };
}

// Busca contexto relevante no Mem0 antes de executar ações
export async function getRelevantMemories(query: string): Promise<string[]> {
  const result = await searchMemories(query);
  
  if (result.success && result.data?.results) {
    return result.data.results.map((m: any) => m.memory || m.text);
  }
  
  return [];
}
