import type { VercelRequest, VercelResponse } from '@vercel/node';

const CLICKUP_API_KEY = process.env.VITE_CLICKUP_API_KEY || process.env.CLICKUP_API_KEY;
const CLICKUP_BASE_URL = 'https://api.clickup.com/api/v2';

async function clickupRequest(endpoint: string, options: RequestInit = {}) {
  const response = await fetch(`${CLICKUP_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Authorization': CLICKUP_API_KEY!,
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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const { action, listId, taskId, task, workspaceId } = req.body;

    switch (action) {
      case 'createTask':
        const created = await clickupRequest(`/list/${listId}/task`, {
          method: 'POST',
          body: JSON.stringify(task),
        });
        return res.status(200).json(created);

      case 'getTasks':
        const tasks = await clickupRequest(`/list/${listId}/task`);
        return res.status(200).json(tasks);

      case 'updateTask':
        const updated = await clickupRequest(`/task/${taskId}`, {
          method: 'PUT',
          body: JSON.stringify(task),
        });
        return res.status(200).json(updated);

      case 'deleteTask':
        await clickupRequest(`/task/${taskId}`, {
          method: 'DELETE',
        });
        return res.status(200).json({ success: true });

      case 'getLists':
        const lists = await clickupRequest(`/team/${workspaceId}/list`);
        return res.status(200).json(lists);

      case 'getUser':
        const user = await clickupRequest('/user');
        return res.status(200).json(user);

      default:
        return res.status(400).json({ error: 'Invalid action' });
    }
  } catch (error: any) {
    console.error('ClickUp API error:', error);
    return res.status(500).json({ error: error.message });
  }
}
