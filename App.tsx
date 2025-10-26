
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Chat } from '@google/genai';
import { ChatWindow } from './components/ChatWindow';
import { ChatInput } from './components/ChatInput';
import { ServicePanel } from './components/ServicePanel';
import { Notepad } from './components/Notepad';
import { Message, ChatMode, Geolocation, Reminder } from './types';
import { 
  sendMessageToGemini, 
  startChatSession, 
  sendMessageWithGrounding, 
  sendMessageWithDeepThought 
} from './services/geminiService';
import { parseAndExecuteCommand, getRelevantMemories } from './services/commandParser';
import { CheckCircleIcon } from './components/icons';

export default function App() {
  const [messages, setMessages] = useState<Message[]>(() => {
    const savedMessages = localStorage.getItem('chatHistory');
    return savedMessages ? JSON.parse(savedMessages) : [
      {
        role: 'model',
        content: 'Pronto para começar. O que precisa ser feito?',
      },
    ];
  });
  
  const [notepadContent, setNotepadContent] = useState<string>(() => {
    return localStorage.getItem('notepadContent') || '';
  });

  const [reminders, setReminders] = useState<Reminder[]>(() => {
    const savedReminders = localStorage.getItem('reminders');
    return savedReminders ? JSON.parse(savedReminders) : [
      { id: 1, text: 'Revisar proposta comercial Q3.' },
      { id: 2, text: 'Confirmar reunião com time de design.' },
    ];
  });

  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<ChatMode>('chat');
  const chatRef = useRef<Chat | null>(null);
  const chatInputRef = useRef<HTMLTextAreaElement>(null);
  const [geolocation, setGeolocation] = useState<Geolocation | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  useEffect(() => {
    localStorage.setItem('chatHistory', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('notepadContent', notepadContent);
  }, [notepadContent]);
  
  useEffect(() => {
    localStorage.setItem('reminders', JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    chatRef.current = startChatSession();
  }, []);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGeolocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setGeoError(null);
      },
      (error) => {
        console.error("Geolocation error:", error);
        setGeoError('Não foi possível obter a localização. A busca por mapas pode não ser precisa.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, []);

  const handleSendMessage = useCallback(async (text: string) => {
    if (!text.trim()) return;

    const userMessage: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Tenta executar comandos de integração primeiro
      const commandResult = await parseAndExecuteCommand(text);
      
      if (commandResult.isCommand) {
        const response: Message = {
          role: 'model',
          content: commandResult.response || commandResult.error || 'Comando executado'
        };
        setMessages(prev => [...prev, response]);
        return;
      }

      // Comando de lembrete local
      if (text.toLowerCase().startsWith('lembrete:') || text.toLowerCase().startsWith('lembrar-me de')) {
        const reminderText = text.substring(text.indexOf(':') + 1).trim();
        const newReminder: Reminder = { id: Date.now(), text: reminderText };
        setReminders(prev => [...prev, newReminder]);
        const response: Message = {
          role: 'model',
          content: `Certo. Lembrete definido: "${reminderText}"`
        };
        setMessages(prev => [...prev, response]);
      } else {
        // Busca memórias relevantes antes de processar
        const memories = await getRelevantMemories(text);
        let contextualInfo = '';
        if (memories.length > 0) {
          contextualInfo = `\n\n[Contexto das memórias: ${memories.join('; ')}]`;
        }

        let response: Message;
        if (mode === 'search' || mode === 'maps') {
          response = await sendMessageWithGrounding(text + contextualInfo, mode, geolocation);
        } else if (mode === 'deepThought') {
          response = await sendMessageWithDeepThought(text + contextualInfo);
        } else {
          if (!chatRef.current) {
            chatRef.current = startChatSession();
          }
          response = await sendMessageToGemini(chatRef.current, text + contextualInfo);
        }
        setMessages(prev => [...prev, response]);
      }
    } catch (error) {
      console.error("Failed to send message:", error);
      const errorMessage: Message = {
        role: 'model',
        content: 'Ocorreu um erro. Verifique a solicitação e tente novamente.'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [geolocation, mode]);

  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSaveSession = useCallback(() => {
    const timestamp = new Date().toISOString().split('T')[0];
    let fileContent = `# >_ Alcides: Histórico da Sessão - ${timestamp}\n\n`;
    
    fileContent += '## Histórico do Chat\n\n';
    messages.forEach(msg => {
      const prefix = msg.role === 'user' ? '> **Usuário:**' : '> **Alcides:**';
      fileContent += `${prefix}\n${msg.content.replace(/\n/g, '\n> ')}\n\n---\n\n`;
    });

    if (notepadContent.trim()) {
      fileContent += `## Bloco de Notas\n\n${notepadContent}`;
    }

    downloadFile(fileContent, `Alcides-Sessao-${timestamp}.md`);
    showNotification('Histórico da sessão baixado.');
  }, [messages, notepadContent]);

  const handleSaveNotepad = useCallback(() => {
    if (!notepadContent.trim()) {
      showNotification('Bloco de notas está vazio.');
      return;
    }
    const timestamp = new Date().toISOString().split('T')[0];
    downloadFile(notepadContent, `Alcides-Nota-${timestamp}.md`);
    showNotification('Nota baixada.');
  }, [notepadContent]);

  const handleChatAreaClick = () => {
    chatInputRef.current?.focus();
  };

  return (
    <div className="flex h-screen w-full bg-black text-gray-300 tracking-tight font-light" style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300 }}>
      {notification && (
        <div className="fixed top-5 right-5 bg-green-500/90 text-white text-sm py-2 px-4 rounded-lg flex items-center gap-2 shadow-lg z-50 animate-fade-in-out">
          <CheckCircleIcon className="w-5 h-5"/>
          {notification}
        </div>
      )}
      <ServicePanel reminders={reminders} />
      <div className="flex flex-1 flex-col h-screen border-x border-gray-900">
        <header className="flex items-center p-6 border-b border-gray-900">
            <h1 className="text-2xl font-light text-[#ffb91a]">
                &gt;_
            </h1>
        </header>
        <main className="flex-1 flex flex-col overflow-y-auto p-4 md:p-6 cursor-text" onClick={handleChatAreaClick}>
           {geoError && (
             <div className="bg-black border border-yellow-500/30 text-yellow-400 text-sm p-2 rounded-md mb-4 text-center">
               {geoError}
             </div>
           )}
          <ChatWindow messages={messages} isLoading={isLoading} />
        </main>
        <footer className="p-4 md:p-6 border-t border-gray-900">
          <ChatInput 
            ref={chatInputRef} 
            onSendMessage={handleSendMessage} 
            onSaveSession={handleSaveSession} 
            isLoading={isLoading}
            mode={mode}
            onModeChange={setMode}
          />
        </footer>
      </div>
      <Notepad 
        content={notepadContent}
        onContentChange={setNotepadContent}
        onSave={handleSaveNotepad}
      />
    </div>
  );
}
