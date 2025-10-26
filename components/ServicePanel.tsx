
import React from 'react';
import { SERVICES } from '../constants';
import { PowerIcon, HistoryIcon } from './icons';

export const ServicePanel: React.FC = () => {
  return (
    <aside className="hidden md:flex flex-col w-64 bg-black">
      <header className="flex items-center p-6 border-b border-gray-900 h-[89px]">
         <HistoryIcon className="w-6 h-6 text-[#ffb91a]" aria-label="Histórico" />
      </header>
      <div className="flex flex-col flex-1 p-6">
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
      </div>
    </aside>
  );
};
