export interface NotionPage {
  id: string;
  properties: Record<string, any>;
  url: string;
  created_time: string;
  last_edited_time: string;
}

export interface NotionDatabase {
  id: string;
  title: Array<{ plain_text: string }>;
  properties: Record<string, any>;
}

export class NotionClient {
  private apiKey: string;
  private baseUrl = 'https://api.notion.com/v1';
  private version = '2022-06-28';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'Notion-Version': this.version,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Notion API error: ${response.status} - ${error}`);
    }

    return response.json();
  }

  async createPage(parentId: string, properties: Record<string, any>, content?: any[]): Promise<NotionPage> {
    return this.request('/pages', {
      method: 'POST',
      body: JSON.stringify({
        parent: { database_id: parentId },
        properties,
        children: content || [],
      }),
    });
  }

  async getPage(pageId: string): Promise<NotionPage> {
    return this.request(`/pages/${pageId}`);
  }

  async updatePage(pageId: string, properties: Record<string, any>): Promise<NotionPage> {
    return this.request(`/pages/${pageId}`, {
      method: 'PATCH',
      body: JSON.stringify({ properties }),
    });
  }

  async queryDatabase(databaseId: string, filter?: any): Promise<NotionPage[]> {
    const response = await this.request(`/databases/${databaseId}/query`, {
      method: 'POST',
      body: JSON.stringify({ filter }),
    });
    return response.results || [];
  }

  async getDatabase(databaseId: string): Promise<NotionDatabase> {
    return this.request(`/databases/${databaseId}`);
  }

  async appendBlockChildren(blockId: string, children: any[]): Promise<any> {
    return this.request(`/blocks/${blockId}/children`, {
      method: 'PATCH',
      body: JSON.stringify({ children }),
    });
  }

  async search(query: string): Promise<any[]> {
    const response = await this.request('/search', {
      method: 'POST',
      body: JSON.stringify({
        query,
        filter: { property: 'object', value: 'page' },
      }),
    });
    return response.results || [];
  }
}
