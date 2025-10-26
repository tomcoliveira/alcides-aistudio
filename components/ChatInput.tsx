
import React, { useState, forwardRef } from 'react';
import { ChatMode } from '../types';
import { SendIcon, SearchIcon, MapIcon, SparklesIcon, BrainIcon, DownloadIcon } from './icons';

interface ChatInputProps {
  onSendMessage: (text: string, mode: ChatMode) => void;
  onSaveSession: () => void;
  isLoading: boolean;
}

const Tooltip: React.FC<{ text: string; children: React.ReactNode }> = ({ text, children }) => {
    return (
        <div className="relative group flex items-center">
            {children}
            <div className="absolute bottom-full mb-2 w-max px-2 py-1 bg-gray-700 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                {text}
            </div>
        </div>
    );
};

export const ChatInput = forwardRef<HTMLTextAreaElement, ChatInputProps>(
  ({ onSendMessage, onSaveSession, isLoading }, ref) => {
    const [text, setText] = useState('');
    const [mode, setMode] = useState<ChatMode>('chat');

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (text.trim() && !isLoading) {
        onSendMessage(text, mode);
        setText('');
      }
    };
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit(e);
      }
    };

    return (
      <form onSubmit={handleSubmit} className="relative">
        <div className="absolute bottom-full left-0 mb-2 flex items-center space-x-1">
          <button type="button" onClick={() => setMode('chat')} className={`p-2 rounded-full transition-colors duration-200 ${mode === 'chat' ? 'bg-[#ffb91a]/20 text-[#ffb91a]' : 'text-gray-500 hover:bg-gray-900'}`}>
              <Tooltip text="Chat Padrão"><SparklesIcon className="w-5 h-5"/></Tooltip>
          </button>
          <button type="button" onClick={() => setMode('search')} className={`p-2 rounded-full transition-colors duration-200 ${mode === 'search' ? 'bg-[#ffb91a]/20 text-[#ffb91a]' : 'text-gray-500 hover:bg-gray-900'}`}>
              <Tooltip text="Busca Web"><SearchIcon className="w-5 h-5"/></Tooltip>
          </button>
          <button type="button" onClick={() => setMode('maps')} className={`p-2 rounded-full transition-colors duration-200 ${mode === 'maps' ? 'bg-[#ffb91a]/20 text-[#ffb91a]' : 'text-gray-500 hover:bg-gray-900'}`}>
              <Tooltip text="Busca Local"><MapIcon className="w-5 h-5"/></Tooltip>
          </button>
          <button type="button" onClick={() => setMode('deepThought')} className={`p-2 rounded-full transition-colors duration-200 ${mode === 'deepThought' ? 'bg-[#ffb91a]/20 text-[#ffb91a]' : 'text-gray-500 hover:bg-gray-900'}`}>
               <Tooltip text="Análise Complexa"><BrainIcon className="w-5 h-5"/></Tooltip>
          </button>
        </div>
        <div className="flex items-end space-x-2 bg-black border border-gray-900 rounded-xl p-2">
          <textarea
            ref={ref}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Digite sua mensagem..."
            className="flex-1 bg-transparent text-gray-200 placeholder-gray-500 focus:outline-none resize-none px-2 py-2.5 max-h-40"
            rows={1}
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={onSaveSession}
            disabled={isLoading}
            className="flex-shrink-0 w-10 h-10 rounded-lg text-gray-400 flex items-center justify-center transition-colors duration-200 hover:bg-gray-900 hover:text-[#ffb91a] disabled:text-gray-600 disabled:cursor-not-allowed"
            aria-label="Salvar sessão"
          >
            <Tooltip text="Salvar Sessão"><DownloadIcon className="w-5 h-5" /></Tooltip>
          </button>
          <button
            type="submit"
            disabled={isLoading || !text.trim()}
            className="flex-shrink-0 w-10 h-10 rounded-lg bg-[#ffb91a] text-black flex items-center justify-center transition-colors duration-200 hover:bg-yellow-500 disabled:bg-[#1f1f1f] disabled:text-gray-600 disabled:cursor-not-allowed"
            aria-label="Enviar mensagem"
          >
            <SendIcon className="w-5 h-5" />
          </button>
        </div>
      </form>
    );
  }
);
