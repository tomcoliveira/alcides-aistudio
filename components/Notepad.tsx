
import React, { useState, useRef, useEffect } from 'react';
import { SendIcon } from './icons';

interface NotepadProps {
  content: string;
  onContentChange: (content: string) => void;
  onSave: () => void;
}

type Command = 'h1' | 'h2' | 'bold' | 'text' | 'highlight';
const COMMANDS: { key: Command, label: string, md: string }[] = [
    { key: 'h1', label: 'Título 1', md: '# ' },
    { key: 'h2', label: 'Título 2', md: '## ' },
    { key: 'bold', label: 'Negrito', md: '****' },
    { key: 'highlight', label: 'Highlight', md: '``' },
    { key: 'text', label: 'Texto Normal', md: '' },
];


export const Notepad: React.FC<NotepadProps> = ({ content, onContentChange, onSave }) => {
    const [showCommands, setShowCommands] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const commandsRef = useRef<HTMLDivElement>(null);

    // Close commands menu on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (commandsRef.current && !commandsRef.current.contains(event.target as Node)) {
                setShowCommands(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        const text = e.currentTarget.value;
        const cursorPos = e.currentTarget.selectionStart;

        if (e.key === '/') {
            setShowCommands(true);
        } else if (e.key === 'Escape' || (e.key === 'Backspace' && text.charAt(cursorPos-1) === '/')) {
            setShowCommands(false);
        }
    };
    
    const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newContent = e.target.value;
        onContentChange(newContent);
        // Hide commands if the '/' is removed or space is added after it
        if (!newContent.includes('/') || newContent.endsWith('/ ')) {
            setShowCommands(false);
        }
    }

    const handleCommandClick = (md: string) => {
        if (!textareaRef.current) return;
        const textarea = textareaRef.current;
        const start = textarea.selectionStart;
        
        const textBefore = content.substring(0, start);
        const lastSlash = textBefore.lastIndexOf('/');
        
        if (lastSlash !== -1) {
            const newContent = 
                content.substring(0, lastSlash) + 
                md + 
                content.substring(start);
            
            onContentChange(newContent);
            
            setTimeout(() => {
                textarea.focus();
                const cursorPosition = lastSlash + md.length;
                if (md === '****' || md === '``') {
                    textarea.setSelectionRange(cursorPosition - 2, cursorPosition - 2);
                } else {
                    textarea.setSelectionRange(cursorPosition, cursorPosition);
                }
            }, 0);
        }
        setShowCommands(false);
    };

  return (
    <aside className="hidden lg:flex flex-col w-80 bg-[#0b0b0b] p-6">
      <h2 className="text-sm font-semibold uppercase text-gray-500 mb-6 tracking-wider">Bloco de Notas</h2>
      <div className="relative flex-1 flex flex-col">
        <textarea
            ref={textareaRef}
            value={content}
            onChange={handleContentChange}
            onKeyDown={handleKeyDown}
            placeholder="Use / para comandos..."
            className="flex-1 w-full bg-[#111] rounded-lg p-4 text-gray-300 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-[#ffb91a]/50 resize-none font-light leading-relaxed"
        />
        {showCommands && (
            <div ref={commandsRef} className="absolute bg-[#1a1a1a] border border-gray-800 rounded-lg shadow-lg p-2 mt-1 w-48 z-10" style={{top: '20px', left: '20px'}}>
                <ul className="space-y-1">
                    {COMMANDS.map(cmd => (
                         <li key={cmd.key}>
                            <button 
                                onClick={() => handleCommandClick(cmd.md)}
                                className="w-full text-left px-3 py-1.5 text-sm text-gray-300 hover:bg-[#ffb91a]/20 rounded-md transition-colors duration-150"
                            >
                                {cmd.label}
                            </button>
                         </li>
                    ))}
                </ul>
            </div>
        )}
      </div>
      <div className="mt-4">
        <button 
            onClick={onSave}
            className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-lg bg-[#ffb91a] text-black font-normal transition-colors duration-200 hover:bg-yellow-500 disabled:bg-[#1f1f1f] disabled:text-gray-600 disabled:cursor-not-allowed"
        >
            <SendIcon className="w-5 h-5"/>
            <span>Salvar Nota no Drive</span>
        </button>
      </div>
    </aside>
  );
};
