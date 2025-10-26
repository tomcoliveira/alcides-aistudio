// Script para limpar todas as memórias do Mem0

const MEM0_API_KEY = process.env.VITE_MEM0_API_KEY;
const MEM0_USER_ID = process.env.VITE_MEM0_USER_ID;
const MEM0_BASE_URL = 'https://api.mem0.ai/v1';

async function getAllMemories() {
  const response = await fetch(`${MEM0_BASE_URL}/memories/?user_id=${MEM0_USER_ID}`, {
    headers: {
      'Authorization': `Token ${MEM0_API_KEY}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to get memories: ${response.status}`);
  }

  const data = await response.json();
  return data.results || [];
}

async function deleteMemory(memoryId: string) {
  const response = await fetch(`${MEM0_BASE_URL}/memories/${memoryId}/`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Token ${MEM0_API_KEY}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to delete memory ${memoryId}: ${response.status}`);
  }
}

async function clearAllMemories() {
  try {
    console.log('🔍 Buscando memórias...');
    const memories = await getAllMemories();
    
    console.log(`📊 Encontradas ${memories.length} memórias`);
    
    if (memories.length === 0) {
      console.log('✅ Nenhuma memória para deletar');
      return;
    }

    console.log('🗑️  Deletando memórias...');
    for (const memory of memories) {
      await deleteMemory(memory.id);
      console.log(`   ✓ Deletada: ${memory.memory || memory.id}`);
    }
    
    console.log('✅ Todas as memórias foram removidas!');
  } catch (error) {
    console.error('❌ Erro:', error);
  }
}

clearAllMemories();
