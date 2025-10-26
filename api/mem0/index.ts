import type { VercelRequest, VercelResponse } from '@vercel/node';

const MEM0_API_KEY = process.env.VITE_MEM0_API_KEY || process.env.MEM0_API_KEY;
const MEM0_USER_ID = process.env.VITE_MEM0_USER_ID || process.env.MEM0_USER_ID;
const MEM0_BASE_URL = 'https://api.mem0.ai/v1';

async function mem0Request(endpoint: string, options: RequestInit = {}) {
  const response = await fetch(`${MEM0_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Authorization': `Token ${MEM0_API_KEY}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Mem0 API error: ${response.status} - ${error}`);
  }

  return response.json();
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const { action, memory, query, memoryId, metadata } = req.body;

    switch (action) {
      case 'add':
        const addResult = await mem0Request('/memories/', {
          method: 'POST',
          body: JSON.stringify({
            messages: [{ role: 'user', content: memory }],
            user_id: MEM0_USER_ID,
            metadata,
          }),
        });
        return res.status(200).json(addResult);

      case 'search':
        const searchResult = await mem0Request('/memories/search/', {
          method: 'POST',
          body: JSON.stringify({
            query,
            user_id: MEM0_USER_ID,
            limit: 10,
          }),
        });
        return res.status(200).json(searchResult);

      case 'getAll':
        const allMemories = await mem0Request(`/memories/?user_id=${MEM0_USER_ID}`);
        return res.status(200).json(allMemories);

      case 'delete':
        await mem0Request(`/memories/${memoryId}/`, {
          method: 'DELETE',
        });
        return res.status(200).json({ success: true });

      default:
        return res.status(400).json({ error: 'Invalid action' });
    }
  } catch (error: any) {
    console.error('Mem0 API error:', error);
    return res.status(500).json({ error: error.message });
  }
}
