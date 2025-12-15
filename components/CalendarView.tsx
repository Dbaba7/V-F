import React from 'react';
import { Task, Priority } from '../types';

interface CalendarViewProps {
  tasks: Task[];
}

export const CalendarView: React.FC<CalendarViewProps> = ({ tasks }) => {
  // Logic to group tasks
  const activeTasks = tasks.filter(t => !t.completed);
  
  const groups = {
    overdue: [] as Task[],
    today: [] as Task[],
    tomorrow: [] as Task[],
    later: [] as Task[],
    noDate: [] as Task[]
  };

  const today = new Date();
  today.setHours(0,0,0,0);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  activeTasks.forEach(task => {
    if (!task.date) {
      groups.noDate.push(task);
      return;
    }
    const lowerDate = task.date.toLowerCase();
    
    if (lowerDate.includes('today')) {
        groups.today.push(task);
    } else if (lowerDate.includes('tomorrow')) {
        groups.tomorrow.push(task);
    } else {
        groups.later.push(task);
    }
  });

  const renderTask = (task: Task) => (
      <div key={task.id} className="relative z-10 bg-stone-900/50 backdrop-blur-sm p-4 rounded-2xl border border-stone-800 flex gap-4 items-center shadow-sm mb-3 hover:bg-stone-800/80 transition-all">
          <div className="flex-shrink-0 w-12 flex flex-col items-center justify-center bg-stone-800 rounded-xl p-2 border border-stone-700">
            <span className="text-[9px] font-black text-stone-500 uppercase tracking-wide">Due</span>
            <div className={`w-1.5 h-1.5 rounded-full mt-1 ${task.priority === Priority.HIGH ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : task.priority === Priority.MEDIUM ? 'bg-amber-400' : 'bg-emerald-400'}`}></div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start">
               <p className="text-[9px] text-stone-500 font-extrabold uppercase tracking-wider mb-0.5">{task.date}</p>
               {task.tags && task.tags.length > 0 && (
                <span className="text-[9px] px-1.5 py-0.5 bg-stone-800 text-stone-400 font-bold rounded border border-stone-700">#{task.tags[0]}</span>
               )}
            </div>
            <h3 className="font-bold text-sm text-stone-200 truncate">{task.title}</h3>
          </div>
      </div>
  );

  return (
    <div className="pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500 min-h-[60vh]">
      
      {/* Visual Timeline Header */}
      <div className="flex items-center justify-between mb-8 px-2 overflow-x-auto pb-4 pt-2 no-scrollbar scroll-smooth snap-x">
         {Array.from({length: 14}).map((_, i) => {
            const date = new Date();
            date.setDate(date.getDate() + i);
            const isToday = i === 0;
            const dayInitial = date.toLocaleDateString('en-US', { weekday: 'narrow' });
            
            // Random mock progress for visualization
            const progress = isToday ? 0.4 : Math.random() * 0.8; 
            const radius = 18;
            const circumference = 2 * Math.PI * radius;
            const offset = circumference - progress * circumference;

            return (
              <div key={i} className={`snap-start flex flex-col items-center gap-2 min-w-[50px] transition-all duration-300 ${isToday ? 'opacity-100' : 'opacity-40 hover:opacity-80'}`}>
                 <span className="text-[10px] font-bold text-stone-500">{dayInitial}</span>
                 <div className={`relative w-11 h-11 flex items-center justify-center rounded-full ${isToday ? 'bg-stone-800 shadow-[0_0_15px_rgba(0,0,0,0.5)] border border-stone-700' : 'bg-transparent border border-stone-800'}`}>
                    {/* Ring */}
                    {isToday && (
                        <svg className="absolute inset-0 transform -rotate-90 w-11 h-11">
                           <circle className="text-stone-800" strokeWidth="2" stroke="currentColor" fill="transparent" r={radius} cx="22" cy="22" />
                           <circle 
                              className="text-white" 
                              strokeWidth="2" 
                              strokeDasharray={circumference} 
                              strokeDashoffset={offset} 
                              strokeLinecap="round" 
                              stroke="currentColor" 
                              fill="transparent" 
                              r={radius} 
                              cx="22" 
                              cy="22" 
                           />
                        </svg>
                    )}
                    <span className={`text-sm font-bold ${isToday ? 'text-white' : 'text-stone-500'}`}>
                      {date.getDate()}
                    </span>
                 </div>
                 {isToday && <div className="w-1 h-1 bg-white rounded-full shadow-sm mt-1"></div>}
              </div>
            );
         })}
      </div>

      <div className="relative pl-6 border-l border-stone-800 ml-4 space-y-10">
        
        {/* Continuous Timeline Line is the border-l above */}

        {groups.today.length > 0 && (
          <div className="relative">
             <div className="absolute -left-[29px] top-1 w-3 h-3 rounded-full bg-white border-4 border-stone-950 z-20 shadow-[0_0_10px_rgba(255,255,255,0.5)]"></div>
             <h2 className="text-sm font-extrabold text-white mb-4 flex items-center gap-3 sticky top-24 bg-stone-950/80 backdrop-blur-md py-3 -ml-2 pl-2 z-10 w-full border-b border-stone-900">
                Today 
                <span className="px-2 py-0.5 rounded-full bg-stone-800 text-stone-300 text-[10px] border border-stone-700">{groups.today.length} Tasks</span>
             </h2>
             <div className="space-y-1">
                {groups.today.map(renderTask)}
             </div>
          </div>
        )}

        {groups.tomorrow.length > 0 && (
          <div className="relative">
             <div className="absolute -left-[29px] top-1 w-3 h-3 rounded-full bg-stone-600 border-4 border-stone-950 z-20"></div>
             <h2 className="text-xs font-bold text-stone-500 uppercase tracking-widest mb-4 sticky top-24 bg-stone-950/80 backdrop-blur-md py-3 -ml-2 pl-2 z-10">Tomorrow</h2>
             <div className="space-y-1">
                {groups.tomorrow.map(renderTask)}
             </div>
          </div>
        )}

        {groups.later.length > 0 && (
          <div className="relative">
             <div className="absolute -left-[29px] top-1 w-3 h-3 rounded-full bg-stone-700 border-4 border-stone-950 z-20"></div>
             <h2 className="text-xs font-bold text-stone-500 uppercase tracking-widest mb-4 sticky top-24 bg-stone-950/80 backdrop-blur-md py-3 -ml-2 pl-2 z-10">Upcoming</h2>
             <div className="space-y-1">
               {groups.later.map(renderTask)}
             </div>
          </div>
        )}

        <div className="relative">
           <div className="absolute -left-[29px] top-1 w-3 h-3 rounded-full bg-stone-800 border-4 border-stone-950 z-20"></div>
           <h2 className="text-xs font-bold text-stone-500 uppercase tracking-widest mb-4">Backlog</h2>
           {groups.noDate.length === 0 ? (
             <div className="p-8 border border-dashed border-stone-800 rounded-2xl text-center bg-stone-900/30">
               <p className="text-stone-600 text-xs font-medium">No unscheduled tasks.</p>
             </div>
           ) : (
             <div className="grid grid-cols-1 gap-2">
               {groups.noDate.map(task => (
                  <div key={task.id} className="bg-stone-900 p-3 rounded-xl flex items-center justify-between group shadow-sm border border-stone-800/50 hover:border-stone-700 transition-colors">
                     <h3 className="text-xs font-medium text-stone-400 group-hover:text-stone-200">{task.title}</h3>
                     <div className="w-1.5 h-1.5 rounded-full bg-stone-800 group-hover:bg-stone-600"></div>
                  </div>
               ))}
             </div>
           )}
        </div>
      </div>

    </div>
  );
};