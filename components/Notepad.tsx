import React, { useState, useRef } from 'react';
import { DownloadIcon } from './icons';

interface NotepadProps {
  content: string;
  onContentChange: (content: string) => void;
  onSave: () => void;
}

export const Notepad: React.FC<NotepadProps> = ({ content, onContentChange, onSave }) => {
  const [command, setCommand] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!command.startsWith('/') || !textareaRef.current) return;

    const { selectionStart, selectionEnd, value } = textareaRef.current;
    const selectedText = value.substring(selectionStart, selectionEnd);
    const prefix = value.substring(0, selectionStart);
    const suffix = value.substring(selectionEnd);
    let newText = '';

    const commandAction = command.slice(1).trim().toLowerCase();

    switch (commandAction) {
      case 'h1':
        newText = `${prefix}# ${selectedText || 'Título 1'}\n${suffix}`;
        break;
      case 'h2':
        newText = `${prefix}## ${selectedText || 'Título 2'}\n${suffix}`;
        break;
      case 'bold':
        newText = `${prefix}**${selectedText || 'texto em negrito'}**${suffix}`;
        break;
      case 'italic':
        newText = `${prefix}*${selectedText || 'texto em itálico'}*${suffix}`;
        break;
      default:
        setCommand('');
        return;
    }

    onContentChange(newText);
    setCommand('');
    
    // Refocus on textarea after state update
    setTimeout(() => {
        const newCursorPos = selectionStart + newText.length - (prefix.length + suffix.length);
        textareaRef.current?.focus();
        textareaRef.current?.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };


  return (
    <aside className="hidden lg:flex flex-col w-80 bg-black">
       <header className="flex items-center p-6 border-b border-gray-900 h-[89px]">
            <h2 className="text-2xl font-light text-[#ffb91a]">
                //
            </h2>
        </header>
      <div className="relative flex-1 flex flex-col p-6">
        <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => onContentChange(e.target.value)}
            placeholder="Suas notas aqui..."
            className="flex-1 w-full bg-black text-gray-300 placeholder-gray-600 focus:outline-none resize-none font-light leading-relaxed"
        />
        <form onSubmit={handleCommandSubmit} className="mt-4">
            <div className="flex items-end space-x-2 bg-black border border-gray-900 rounded-xl p-2">
                <input
                    type="text"
                    value={command}
                    onChange={(e) => setCommand(e.target.value)}
                    placeholder="Use /h1, /bold, /italic..."
                    className="flex-1 bg-transparent text-gray-200 placeholder-gray-500 focus:outline-none px-2 py-2.5"
                />
                <button 
                    onClick={onSave}
                    type="button"
                    className="flex-shrink-0 w-10 h-10 rounded-lg bg-[#ffb91a] text-black flex items-center justify-center transition-colors duration-200 hover:bg-yellow-500 disabled:bg-[#1f1f1f] disabled:text-gray-600 disabled:cursor-not-allowed"
                    aria-label="Salvar Nota"
                >
                    <DownloadIcon className="w-5 h-5"/>
                </button>
            </div>
        </form>
      </div>
    </aside>
  );
};