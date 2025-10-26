// Service para integrar Mem0, ClickUp e Notion com fallback

export interface IntegrationResponse {
  success: boolean;
  data?: any;
  error?: string;
  source: 'vercel' | 'frontend';
}

async function callVercelFunction(endpoint: string, body: any): Promise<any> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Vercel function error: ${response.status}`);
  }

  return response.json();
}

// ========== MEM0 ==========

export async function addMemory(memory: string, metadata?: Record<string, any>): Promise<IntegrationResponse> {
  try {
    const data = await callVercelFunction('/api/mem0', {
      action: 'add',
      memory,
      metadata,
    });
    return { success: true, data, source: 'vercel' };
  } catch (error: any) {
    return { success: false, error: error.message, source: 'vercel' };
  }
}

export async function searchMemories(query: string): Promise<IntegrationResponse> {
  try {
    const data = await callVercelFunction('/api/mem0', {
      action: 'search',
      query,
    });
    return { success: true, data, source: 'vercel' };
  } catch (error: any) {
    return { success: false, error: error.message, source: 'vercel' };
  }
}

export async function getAllMemories(): Promise<IntegrationResponse> {
  try {
    const data = await callVercelFunction('/api/mem0', {
      action: 'getAll',
    });
    return { success: true, data, source: 'vercel' };
  } catch (error: any) {
    return { success: false, error: error.message, source: 'vercel' };
  }
}

// ========== CLICKUP ==========

export async function createClickUpTask(listId: string, task: {
  name: string;
  description?: string;
  priority?: number;
  due_date?: number;
  assignees?: number[];
  tags?: string[];
}): Promise<IntegrationResponse> {
  try {
    const data = await callVercelFunction('/api/clickup', {
      action: 'createTask',
      listId,
      task,
    });
    return { success: true, data, source: 'vercel' };
  } catch (error: any) {
    return { success: false, error: error.message, source: 'vercel' };
  }
}

export async function getClickUpTasks(listId: string): Promise<IntegrationResponse> {
  try {
    const data = await callVercelFunction('/api/clickup', {
      action: 'getTasks',
      listId,
    });
    return { success: true, data, source: 'vercel' };
  } catch (error: any) {
    return { success: false, error: error.message, source: 'vercel' };
  }
}

export async function getClickUpUser(): Promise<IntegrationResponse> {
  try {
    const data = await callVercelFunction('/api/clickup', {
      action: 'getUser',
    });
    return { success: true, data, source: 'vercel' };
  } catch (error: any) {
    return { success: false, error: error.message, source: 'vercel' };
  }
}

// ========== NOTION ==========

export async function createNotionPage(
  databaseId: string,
  properties: Record<string, any>,
  content?: any[]
): Promise<IntegrationResponse> {
  try {
    const data = await callVercelFunction('/api/notion', {
      action: 'createPage',
      databaseId,
      properties,
      content,
    });
    return { success: true, data, source: 'vercel' };
  } catch (error: any) {
    return { success: false, error: error.message, source: 'vercel' };
  }
}

export async function searchNotionPages(query: string): Promise<IntegrationResponse> {
  try {
    const data = await callVercelFunction('/api/notion', {
      action: 'search',
      query,
    });
    return { success: true, data, source: 'vercel' };
  } catch (error: any) {
    return { success: false, error: error.message, source: 'vercel' };
  }
}

export async function queryNotionDatabase(
  databaseId: string,
  filter?: any
): Promise<IntegrationResponse> {
  try {
    const data = await callVercelFunction('/api/notion', {
      action: 'queryDatabase',
      databaseId,
      filter,
    });
    return { success: true, data, source: 'vercel' };
  } catch (error: any) {
    return { success: false, error: error.message, source: 'vercel' };
  }
}
