export interface Mem0Memory {
  id: string;
  memory: string;
  user_id?: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface Mem0Config {
  apiKey: string;
  userId: string;
}

export class Mem0Client {
  private apiKey: string;
  private userId: string;
  private baseUrl = 'https://api.mem0.ai/v1';

  constructor(config: Mem0Config) {
    this.apiKey = config.apiKey;
    this.userId = config.userId;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Token ${this.apiKey}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`Mem0 API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  async addMemory(memory: string, metadata?: Record<string, any>): Promise<Mem0Memory> {
    return this.request('/memories/', {
      method: 'POST',
      body: JSON.stringify({
        messages: [{ role: 'user', content: memory }],
        user_id: this.userId,
        metadata,
      }),
    });
  }

  async searchMemories(query: string, limit = 10): Promise<Mem0Memory[]> {
    const response = await this.request('/memories/search/', {
      method: 'POST',
      body: JSON.stringify({
        query,
        user_id: this.userId,
        limit,
      }),
    });
    return response.results || [];
  }

  async getAllMemories(): Promise<Mem0Memory[]> {
    const response = await this.request(`/memories/?user_id=${this.userId}`);
    return response.results || [];
  }

  async deleteMemory(memoryId: string): Promise<void> {
    await this.request(`/memories/${memoryId}/`, {
      method: 'DELETE',
    });
  }
}
