
import React from 'react';
import { Message } from '../types';
import { UserIcon, AgentIcon, LinkIcon } from './icons';

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';

  const formatContent = (content: string) => {
    // A simple markdown-like formatter for bold and code blocks
    const formatted = content
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-gray-100">$1</strong>')
      .replace(/`([^`]+)`/g, '<code class="bg-gray-900 text-yellow-400 rounded px-1 py-0.5 text-sm">$1</code>');
    return <div dangerouslySetInnerHTML={{ __html: formatted.replace(/\n/g, '<br />') }} />;
  };


  return (
    <div className={`flex items-start gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-black border border-gray-900 flex items-center justify-center">
          <AgentIcon className="w-5 h-5 text-[#ffb91a]" />
        </div>
      )}

      <div
        className={`flex flex-col rounded-2xl p-4 max-w-lg ${
          isUser
            ? 'bg-[#ffb91a] text-black rounded-br-none'
            : 'bg-black text-gray-300 rounded-bl-none border border-gray-900'
        }`}
      >
        <div className="prose prose-invert prose-sm max-w-none font-light leading-relaxed">
            {formatContent(message.content)}
        </div>
        {message.sources && message.sources.length > 0 && (
          <div className={`mt-4 pt-3 ${isUser ? 'border-t border-black/20' : 'border-t border-gray-700'}`}>
            <h4 className={`text-xs font-semibold mb-2 ${isUser ? 'text-black/70' : 'text-gray-400'}`}>Fontes:</h4>
            <ul className="space-y-1.5">
              {message.sources.map((source, index) => (
                <li key={index}>
                  <a
                    href={source.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center gap-2 text-xs transition-colors duration-200 truncate ${isUser ? 'text-black/90 hover:text-black' : 'text-[#ffb91a] hover:text-yellow-400'}`}
                  >
                    <LinkIcon className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{source.title || source.uri}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center">
          <UserIcon className="w-5 h-5 text-gray-400" />
        </div>
      )}
    </div>
  );
};
