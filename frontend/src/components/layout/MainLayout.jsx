import React from 'react';
import { Sidebar } from './Sidebar';

export const MainLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-[#0a0c10] text-[#f8fafc]">
      <Sidebar />
      
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <main className="flex-1 overflow-y-auto px-6 py-4">
          <div className="max-w-full mx-auto w-full h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};