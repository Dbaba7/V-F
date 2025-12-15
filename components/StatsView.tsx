
import React, { useEffect, useState } from 'react';
import { Persona, Task, Priority } from '../types';
import { PERSONAS } from '../constants';
import { useToast } from './ToastProvider';

interface StatsViewProps {
  tasks: Task[];
  currentPersona: Persona;
  onPersonaChange: (p: Persona) => void;
  onPlayBriefing: () => void;
}

const AnimatedCounter = ({ value }: { value: number }) => {
    const [count, setCount] = useState(0);
    useEffect(() => {
        if (value === 0) {
          setCount(0);
          return;
        }
        
        let start = 0;
        const duration = 1000;
        const stepTime = Math.max(Math.floor(duration / value), 20);
        
        const timer = setInterval(() => {
            start += 1;
            setCount(start);
            if (start >= value) {
              setCount(value);
              clearInterval(timer);
            }
        }, stepTime);

        return () => clearInterval(timer);
    }, [value]);

    return <span>{count}</span>;
}

export const StatsView: React.FC<StatsViewProps> = ({ tasks, currentPersona, onPersonaChange, onPlayBriefing }) => {
  const { showToast } = useToast();
  
  // -- Stats Logic --
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const progress = total === 0 ? 0 : (completed / total) * 100;
  
  // Priority Counts for Heatmap
  const highCount = tasks.filter(t => t.priority === Priority.HIGH).length;
  const medCount = tasks.filter(t => t.priority === Priority.MEDIUM).length;
  const lowCount = tasks.filter(t => t.priority === Priority.LOW).length;
  
  // Calculate Streak (Simulated for demo)
  const streak = 3; 

  // Calculate Last 7 Days Activity (Simulated)
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dayStr = d.toLocaleDateString('en-US', { weekday: 'narrow' });
    const count = tasks.filter(t => {
       const taskDate = new Date(t.createdAt);
       return taskDate.getDate() === d.getDate();
    }).length;
    return { day: dayStr, count: Math.max(1, count * 2) }; // Scaled for visuals
  });

  const maxActivity = Math.max(...last7Days.map(d => d.count), 5);

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(tasks, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "voiceflow_backup.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    showToast("Data exported successfully", "success");
  };

  return (
    <div className="pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Top Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Completion Ring */}
        <div className="bg-gradient-to-br from-white to-stone-50 dark:from-stone-800 dark:to-stone-900 rounded-3xl p-5 shadow-lg shadow-stone-200/50 dark:shadow-none border border-stone-100 dark:border-stone-700 flex flex-col items-center justify-center relative overflow-hidden group">
            <svg className="w-24 h-24 transform -rotate-90">
              <circle className="text-stone-100 dark:text-stone-700" strokeWidth="8" stroke="currentColor" fill="transparent" r="38" cx="48" cy="48" />
              <circle className="text-stone-900 dark:text-white transition-all duration-1000 ease-out" strokeWidth="8" strokeDasharray="239" strokeDashoffset={239 - (239 * progress) / 100} strokeLinecap="round" stroke="currentColor" fill="transparent" r="38" cx="48" cy="48" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-black text-stone-900 dark:text-white tracking-tighter"><AnimatedCounter value={Math.round(progress)} />%</span>
            </div>
            <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest mt-2">Daily Goal</p>
        </div>

        {/* Streak & Briefing */}
        <div className="flex flex-col gap-4">
           <div className="flex-1 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-stone-800 dark:to-stone-800 rounded-3xl p-4 border border-orange-100 dark:border-stone-700 flex items-center justify-between relative overflow-hidden shadow-sm">
              <div className="z-10">
                 <span className="text-3xl font-black text-orange-600 dark:text-orange-400"><AnimatedCounter value={streak} /></span>
                 <p className="text-[10px] font-bold text-orange-400 dark:text-orange-500 uppercase tracking-widest">Streak</p>
              </div>
              <div className="text-5xl opacity-20 z-0 absolute -right-2 -bottom-2 grayscale">🔥</div>
           </div>
           
           <button 
             onClick={onPlayBriefing}
             className="flex-1 bg-stone-900 dark:bg-white rounded-3xl p-4 flex flex-col items-center justify-center text-white dark:text-stone-900 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-stone-900/20"
           >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 mb-1">
                 <path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" />
              </svg>
              <span className="text-[10px] font-bold uppercase tracking-widest">Briefing</span>
           </button>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 mb-8">
          
          {/* Priority Heatmap */}
          <div className="bg-white dark:bg-stone-800 rounded-3xl p-6 shadow-sm border border-stone-100 dark:border-stone-700">
             <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-4">Workload Breakdown</h3>
             <div className="space-y-4">
                {[
                  { label: 'High Priority', count: highCount, color: 'bg-red-500', bg: 'bg-red-100 dark:bg-red-900/20' },
                  { label: 'Medium', count: medCount, color: 'bg-amber-400', bg: 'bg-amber-100 dark:bg-amber-900/20' },
                  { label: 'Low Maintenance', count: lowCount, color: 'bg-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-900/20' }
                ].map((item) => (
                   <div key={item.label}>
                      <div className="flex justify-between text-[11px] font-bold text-stone-500 mb-1.5">
                         <span>{item.label}</span>
                         <span>{item.count}</span>
                      </div>
                      <div className={`w-full h-2.5 rounded-full overflow-hidden ${item.bg}`}>
                         <div className={`h-full rounded-full ${item.color} shadow-sm transition-all duration-1000 ease-out`} style={{ width: `${(item.count / Math.max(total, 1)) * 100}%` }}></div>
                      </div>
                   </div>
                ))}
             </div>
          </div>

          {/* Activity Chart */}
          <div className="bg-white dark:bg-stone-800 rounded-3xl p-6 shadow-sm border border-stone-100 dark:border-stone-700">
             <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-6">Productivity Pulse</h3>
             <div className="flex items-end justify-between h-28 gap-3">
                {last7Days.map((d, i) => (
                  <div key={i} className="flex flex-col items-center gap-2 flex-1 group">
                     <div 
                       className="w-full bg-stone-100 dark:bg-stone-700/50 rounded-t-lg relative overflow-hidden transition-all duration-500 group-hover:bg-stone-200 dark:group-hover:bg-stone-600"
                       style={{ height: `${(d.count / maxActivity) * 100}%` }}
                     >
                        {/* Gradient Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-stone-200/50 to-transparent dark:from-stone-600/50"></div>
                     </div>
                     <span className="text-[9px] font-bold text-stone-400 uppercase">{d.day}</span>
                  </div>
                ))}
             </div>
          </div>
      </div>

      {/* AI Persona Section */}
      <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-4 px-2">Assistant Personality</h3>
      <div className="space-y-3 mb-8">
        {PERSONAS.map((persona) => {
          const isActive = currentPersona.id === persona.id;
          return (
            <button
              key={persona.id}
              onClick={() => onPersonaChange(persona)}
              className={`
                w-full text-left p-4 rounded-2xl border-2 transition-all duration-300 flex items-center justify-between group active:scale-98
                ${isActive 
                  ? 'bg-white dark:bg-stone-800 border-stone-900 dark:border-white shadow-lg' 
                  : 'bg-stone-50 dark:bg-stone-900 border-transparent hover:bg-white dark:hover:bg-stone-800 hover:shadow-sm'}
              `}
            >
              <div className="flex items-center gap-4">
                 <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl shadow-sm transition-transform group-hover:scale-110 ${isActive ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-900' : 'bg-white dark:bg-stone-800 text-stone-500'}`}>
                    {persona.name.charAt(0)}
                 </div>
                 <div>
                   <h4 className={`font-bold ${isActive ? 'text-stone-900 dark:text-white' : 'text-stone-600 dark:text-stone-300'}`}>{persona.name}</h4>
                   <p className="text-xs font-medium text-stone-400">{persona.description}</p>
                 </div>
              </div>
              
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${isActive ? 'border-stone-900 dark:border-white' : 'border-stone-200 dark:border-stone-700'}`}>
                 {isActive && <div className="w-2.5 h-2.5 rounded-full bg-stone-900 dark:bg-white" />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Utilities */}
      <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-4 px-2">System</h3>
      <button 
        onClick={handleExport}
        className="w-full bg-white dark:bg-stone-800 p-5 rounded-2xl border border-stone-100 dark:border-stone-700 flex items-center gap-4 hover:bg-stone-50 dark:hover:bg-stone-700 transition-colors active:scale-98"
      >
        <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
           <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
             <path fillRule="evenodd" d="M12 2.25a.75.75 0 01.75.75v11.69l3.22-3.22a.75.75 0 111.06 1.06l-4.5 4.5a.75.75 0 01-1.06 0l-4.5-4.5a.75.75 0 111.06-1.06l3.22 3.22V3a.75.75 0 01.75-.75zm0 16.5a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5a.75.75 0 01.75-.75z" clipRule="evenodd" />
           </svg>
        </div>
        <div className="text-left">
           <h4 className="font-bold text-sm text-stone-900 dark:text-white">Export Backup</h4>
           <p className="text-xs text-stone-400">Download your data as JSON</p>
        </div>
      </button>

    </div>
  );
};
