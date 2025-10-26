import type { VercelRequest, VercelResponse } from '@vercel/node';

const NOTION_API_KEY = process.env.VITE_NOTION_API_KEY || process.env.NOTION_API_KEY;
const NOTION_BASE_URL = 'https://api.notion.com/v1';
const NOTION_VERSION = '2022-06-28';

async function notionRequest(endpoint: string, options: RequestInit = {}) {
  const response = await fetch(`${NOTION_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Authorization': `Bearer ${NOTION_API_KEY}`,
      'Content-Type': 'application/json',
      'Notion-Version': NOTION_VERSION,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Notion API error: ${response.status} - ${error}`);
  }

  return response.json();
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const { action, pageId, databaseId, properties, content, filter, query } = req.body;

    switch (action) {
      case 'createPage':
        const created = await notionRequest('/pages', {
          method: 'POST',
          body: JSON.stringify({
            parent: { database_id: databaseId },
            properties,
            children: content || [],
          }),
        });
        return res.status(200).json(created);

      case 'getPage':
        const page = await notionRequest(`/pages/${pageId}`);
        return res.status(200).json(page);

      case 'updatePage':
        const updated = await notionRequest(`/pages/${pageId}`, {
          method: 'PATCH',
          body: JSON.stringify({ properties }),
        });
        return res.status(200).json(updated);

      case 'queryDatabase':
        const results = await notionRequest(`/databases/${databaseId}/query`, {
          method: 'POST',
          body: JSON.stringify({ filter }),
        });
        return res.status(200).json(results);

      case 'getDatabase':
        const database = await notionRequest(`/databases/${databaseId}`);
        return res.status(200).json(database);

      case 'appendBlocks':
        const appended = await notionRequest(`/blocks/${pageId}/children`, {
          method: 'PATCH',
          body: JSON.stringify({ children: content }),
        });
        return res.status(200).json(appended);

      case 'search':
        const searchResults = await notionRequest('/search', {
          method: 'POST',
          body: JSON.stringify({
            query,
            filter: { property: 'object', value: 'page' },
          }),
        });
        return res.status(200).json(searchResults);

      default:
        return res.status(400).json({ error: 'Invalid action' });
    }
  } catch (error: any) {
    console.error('Notion API error:', error);
    return res.status(500).json({ error: error.message });
  }
}
