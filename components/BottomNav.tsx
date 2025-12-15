import React from 'react';

type Tab = 'tasks' | 'calendar' | 'assistant';

interface BottomNavProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  return (
    <div className="fixed bottom-6 left-6 right-6 z-40 pointer-events-none">
      <div className="max-w-[280px] mx-auto bg-white/90 dark:bg-stone-800/90 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.12)] rounded-full p-2 pointer-events-auto flex items-center justify-between relative">
        
        {/* Active Pill Indicator */}
        <div 
          className={`absolute top-2 bottom-2 w-[calc(33.33%-8px)] bg-stone-900 dark:bg-stone-100 rounded-full transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] shadow-md`}
          style={{
            left: activeTab === 'tasks' ? '8px' : activeTab === 'calendar' ? 'calc(50% - 22px)' : 'calc(100% - 88px)' // Adjusted for spacing
          }}
        />

        <button 
          onClick={() => onTabChange('tasks')}
          className={`relative z-10 flex-1 flex flex-col items-center justify-center h-12 rounded-full transition-colors duration-200 active:scale-90 ${activeTab === 'tasks' ? 'text-white dark:text-stone-900' : 'text-stone-400 dark:text-stone-500 hover:text-stone-600'}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
            <path fillRule="evenodd" d="M2.625 6.75a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0zm4.875 0A.75.75 0 018.25 6h12a.75.75 0 010 1.5h-12a.75.75 0 01-.75-.75zM2.625 12a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0zM7.5 12a.75.75 0 01.75-.75h12a.75.75 0 010 1.5h-12A.75.75 0 017.5 12zm-4.875 5.25a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0zm4.875 0a.75.75 0 01.75-.75h12a.75.75 0 010 1.5h-12a.75.75 0 01-.75-.75z" clipRule="evenodd" />
          </svg>
        </button>

        <button 
          onClick={() => onTabChange('calendar')}
          className={`relative z-10 flex-1 flex flex-col items-center justify-center h-12 rounded-full transition-colors duration-200 active:scale-90 ${activeTab === 'calendar' ? 'text-white dark:text-stone-900' : 'text-stone-400 dark:text-stone-500 hover:text-stone-600'}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
            <path fillRule="evenodd" d="M6.75 2.25A.75.75 0 017.5 3v1.5h9V3A.75.75 0 0118 3v1.5h.75a3 3 0 013 3v11.25a3 3 0 01-3 3H5.25a3 3 0 01-3-3V7.5a3 3 0 013-3H6V3a.75.75 0 01.75-.75zm13.5 9a1.5 1.5 0 00-1.5-1.5H5.25a1.5 1.5 0 00-1.5 1.5v7.5a1.5 1.5 0 001.5 1.5h13.5a1.5 1.5 0 001.5-1.5v-7.5z" clipRule="evenodd" />
          </svg>
        </button>

        <button 
          onClick={() => onTabChange('assistant')}
          className={`relative z-10 flex-1 flex flex-col items-center justify-center h-12 rounded-full transition-colors duration-200 active:scale-90 ${activeTab === 'assistant' ? 'text-white dark:text-stone-900' : 'text-stone-400 dark:text-stone-500 hover:text-stone-600'}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
             <path fillRule="evenodd" d="M9 4.5a.75.75 0 01.721.544l.813 2.846a3.75 3.75 0 002.576 2.576l2.846.813a.75.75 0 010 1.442l-2.846.813a3.75 3.75 0 00-2.576 2.576l-.813 2.846a.75.75 0 01-1.442 0l-.813-2.846a3.75 3.75 0 00-2.576-2.576l-2.846-.813a.75.75 0 010-1.442l2.846-.813a3.75 3.75 0 002.576-2.576l.813-2.846A.75.75 0 019 4.5zM9 6a.75.75 0 01.75.75V15a.75.75 0 01-1.5 0V6.75A.75.75 0 019 6z" clipRule="evenodd" />
             <path d="M14.5 9a.75.75 0 01.75.75V15a.75.75 0 01-1.5 0V9.75A.75.75 0 0114.5 9z" />
          </svg>
        </button>

      </div>
    </div>
  );
};