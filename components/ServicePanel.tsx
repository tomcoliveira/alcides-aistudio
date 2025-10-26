
import React from 'react';
import { SERVICES } from '../constants';
import { Reminder } from '../types';
import { PowerIcon, HistoryIcon, PlusIcon, BellIcon } from './icons';

interface ServicePanelProps {
  reminders: Reminder[];
}

export const ServicePanel: React.FC<ServicePanelProps> = ({ reminders }) => {
  // Placeholder data for chat history
  const chatHistory = [
    { id: 1, title: 'Planejamento Q3' },
    { id: 2, title: 'Revisão de Roteiro' },
    { id: 3, title: 'Análise de Concorrentes' },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-[#0b0b0b] p-6 space-y-8">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <HistoryIcon className="h-5 w-5 text-gray-500" />
            <h2 className="text-sm font-semibold uppercase text-gray-500 tracking-wider">Histórico</h2>
          </div>
          <button className="text-gray-500 hover:text-[#ffb91a] transition-colors duration-200">
            <PlusIcon className="h-5 w-5" />
          </button>
        </div>
        <ul className="space-y-2">
          {chatHistory.map(chat => (
            <li key={chat.id}>
              <a href="#" className="block text-gray-400 hover:text-white font-light text-sm truncate p-1.5 rounded-md hover:bg-gray-800/50 transition-colors duration-200">
                {chat.title}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <div className="flex items-center space-x-2 mb-4">
          <BellIcon className="h-5 w-5 text-gray-500" />
          <h2 className="text-sm font-semibold uppercase text-gray-500 tracking-wider">Lembretes</h2>
        </div>
        <ul className="space-y-2.5">
            {reminders.length > 0 ? reminders.map(reminder => (
                <li key={reminder.id} className="text-gray-400 text-sm font-light flex items-start gap-2">
                    <span className="text-[#ffb91a] mt-1">-</span>
                    <span>{reminder.text}</span>
                </li>
            )) : (
                <li className="text-gray-600 text-sm font-light italic">Nenhum lembrete ativo.</li>
            )}
        </ul>
      </div>

      <div className="mt-auto">
        <h2 className="text-sm font-semibold uppercase text-gray-500 mb-6 tracking-wider pt-8 border-t border-gray-900">Serviços Conectados</h2>
        <ul className="space-y-4">
          {SERVICES.map((service) => (
            <li key={service.name} className="flex items-center space-x-3">
              <service.icon className="h-5 w-5 text-gray-400" />
              <span className="text-gray-300 font-light">{service.name}</span>
              <div className="flex-1 flex justify-end">
                <div className="w-2 h-2 rounded-full bg-[#ffb91a]/80"></div>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <button className="flex items-center w-full space-x-3 text-left text-gray-500 hover:text-[#ffb91a] transition-colors duration-200">
            <PowerIcon className="h-5 w-5" />
            <span className="font-light">Desconectar</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
