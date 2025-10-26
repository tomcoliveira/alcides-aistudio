export interface ClickUpTask {
  id: string;
  name: string;
  description?: string;
  status: {
    status: string;
    color: string;
  };
  priority?: {
    priority: string;
    color: string;
  };
  due_date?: string;
  assignees?: Array<{ id: string; username: string }>;
  tags?: Array<{ name: string }>;
  url: string;
}

export interface ClickUpList {
  id: string;
  name: string;
  folder?: { id: string; name: string };
}

export class ClickUpClient {
  private apiKey: string;
  private baseUrl = 'https://api.clickup.com/api/v2';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': this.apiKey,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`ClickUp API error: ${response.status} - ${error}`);
    }

    return response.json();
  }

  async createTask(listId: string, task: {
    name: string;
    description?: string;
    priority?: number;
    due_date?: number;
    assignees?: number[];
    tags?: string[];
  }): Promise<ClickUpTask> {
    return this.request(`/list/${listId}/task`, {
      method: 'POST',
      body: JSON.stringify(task),
    });
  }

  async getTasks(listId: string): Promise<ClickUpTask[]> {
    const response = await this.request(`/list/${listId}/task`);
    return response.tasks || [];
  }

  async updateTask(taskId: string, updates: Partial<ClickUpTask>): Promise<ClickUpTask> {
    return this.request(`/task/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteTask(taskId: string): Promise<void> {
    await this.request(`/task/${taskId}`, {
      method: 'DELETE',
    });
  }

  async getLists(workspaceId: string): Promise<ClickUpList[]> {
    const response = await this.request(`/team/${workspaceId}/list`);
    return response.lists || [];
  }

  async getUser() {
    return this.request('/user');
  }
}
