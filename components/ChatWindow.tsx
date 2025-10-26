
import React, { useEffect, useRef } from 'react';
import { Message } from '../types';
import { ChatMessage } from './ChatMessage';

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isLoading }) => {
  const endOfMessagesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 space-y-6 overflow-y-auto pr-2">
      {messages.map((msg, index) => (
        <ChatMessage key={index} message={msg} />
      ))}
      {isLoading && (
        <div className="flex justify-start">
            <div className="flex items-center space-x-2 bg-black border border-gray-900 rounded-2xl p-3 max-w-lg">
                <div className="w-2 h-2 bg-[#ffb91a] rounded-full animate-pulse"></div>
                <div className="w-2 h-2 bg-[#ffb91a] rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-[#ffb91a] rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
            </div>
        </div>
      )}
      <div ref={endOfMessagesRef} />
    </div>
  );
};
