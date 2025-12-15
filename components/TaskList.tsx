import React, { useState, useEffect, useRef } from 'react';
import { Task, Priority, RecurrenceType, SubTask } from '../types';
import { useToast } from './ToastProvider';

interface TaskListProps {
  tasks: Task[];
  isLoading?: boolean;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
  onUpdate: (id: string, updates: Partial<Task>) => void;
  onDuplicate: (id: string) => void;
  zenMode: boolean;
  onExitZen: () => void;
}

interface TaskItemProps {
  task: Task;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
  onUpdate: (id: string, updates: Partial<Task>) => void;
  onDuplicate: (id: string) => void;
  isZen?: boolean;
  index?: number;
}

const PRIORITY_DOTS = {
  [Priority.HIGH]: 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]',
  [Priority.MEDIUM]: 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]',
  [Priority.LOW]: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]',
};

// Auto-assign pastel colors based on tag string
const getTagColor = (tag: string) => {
  const colors = [
    'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200',
    'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-200',
    'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200',
    'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-200',
    'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-200',
  ];
  let hash = 0;
  for (let i = 0; i < tag.length; i++) hash = tag.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
};

const SkeletonLoader = () => (
  <div className="space-y-4">
    {[1, 2, 3].map((i) => (
      <div key={i} className="bg-white dark:bg-stone-800 rounded-2xl p-4 shadow-sm border border-stone-100 dark:border-stone-700 animate-pulse flex items-center gap-4">
        <div className="w-6 h-6 rounded-full bg-stone-200 dark:bg-stone-700" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-stone-200 dark:bg-stone-700 rounded w-3/4" />
          <div className="h-3 bg-stone-100 dark:bg-stone-800 rounded w-1/4" />
        </div>
      </div>
    ))}
  </div>
);

const EmptyState = () => (
  <div className="flex flex-col items-center justify-center py-20 animate-in fade-in zoom-in-95 duration-700">
    <div className="w-48 h-48 relative mb-6">
       <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-stone-200 dark:text-stone-800">
          <path fill="currentColor" d="M47.7,-61.8C61.3,-55.1,71.5,-41.8,75.3,-27.4C79.1,-13,76.5,2.5,70.5,16.5C64.5,30.5,55.1,43,43.5,52.2C31.9,61.4,18.1,67.3,3.3,62.8C-11.5,58.3,-27.3,43.4,-39.8,29.9C-52.3,16.4,-61.5,4.3,-60.8,-7.4C-60.1,-19.1,-49.5,-30.4,-38.3,-37.6C-27.1,-44.8,-15.3,-47.9,0.5,-48.6C16.3,-49.3,34.1,-68.5,47.7,-61.8Z" transform="translate(100 100)" />
       </svg>
       <div className="absolute inset-0 flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 text-stone-300 dark:text-stone-600">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.125 2.25h-4.5c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125v-9M10.125 2.25h.375a9 9 0 019 9v.375M10.125 2.25A3.375 3.375 0 0113.5 5.625v1.5c0 .66.54 1.2 1.2 1.2h1.5m-1.8 13.5h3.75a.75.75 0 00.75-.75V10.5a.75.75 0 00-.75-.75H14.625a.75.75 0 00-.75.75v8.25a.75.75 0 00.75.75z" />
          </svg>
       </div>
    </div>
    <h3 className="text-xl font-bold text-stone-900 dark:text-stone-100 mb-2">All Clear</h3>
    <p className="text-stone-500 text-center max-w-[200px] leading-relaxed">Relax, recharge, or tap the mic to add something new.</p>
  </div>
);

const TaskItem: React.FC<TaskItemProps> = ({ 
  task, 
  onDelete, 
  onToggle, 
  onUpdate,
  onDuplicate,
  isZen = false,
  index = 0
}) => {
  const [isExpanded, setIsExpanded] = useState(isZen); 
  const [showContextMenu, setShowContextMenu] = useState(false);
  const { showToast } = useToast();
  
  // Edit State
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [priority, setPriority] = useState(task.priority);
  const [date, setDate] = useState(task.date || '');
  const [recurrence, setRecurrence] = useState<RecurrenceType>(task.recurrence || null);
  const [subtasks, setSubtasks] = useState<SubTask[]>(task.subtasks || []);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  // Swipe State
  const [dragStartX, setDragStartX] = useState<number | null>(null);
  const [dragCurrentX, setDragCurrentX] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const longPressTimerRef = useRef<number | null>(null);
  const itemRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (!isExpanded) {
      setTitle(task.title);
      setDescription(task.description || '');
      setPriority(task.priority);
      setDate(task.date || '');
      setRecurrence(task.recurrence || null);
      setSubtasks(task.subtasks || []);
    }
  }, [task, isExpanded]);

  const handleSave = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    onUpdate(task.id, {
      title,
      description,
      priority,
      date: date.trim() || undefined,
      recurrence,
      subtasks
    });
    if (!isZen) setIsExpanded(false);
    showToast("Task updated", "success");
  };

  const handleAddSubtask = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newSubtaskTitle.trim()) {
      e.preventDefault();
      const newSub: SubTask = {
        id: Date.now().toString(),
        title: newSubtaskTitle.trim(),
        completed: false
      };
      setSubtasks([...subtasks, newSub]);
      setNewSubtaskTitle('');
    }
  };

  const toggleSubtask = (subId: string) => {
    setSubtasks(subtasks.map(s => s.id === subId ? { ...s, completed: !s.completed } : s));
  };

  const deleteSubtask = (subId: string) => {
    setSubtasks(subtasks.filter(s => s.id !== subId));
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.vibrate) navigator.vibrate(50);
    onDelete(task.id);
  };

  const handleToggle = (e: React.MouseEvent) => {
     e.stopPropagation();
     if (navigator.vibrate) navigator.vibrate(10);
     onToggle(task.id);
  };

  const startLongPress = (e: React.TouchEvent | React.MouseEvent) => {
    if (isExpanded || isZen) return;
    longPressTimerRef.current = window.setTimeout(() => {
      setShowContextMenu(true);
      if (navigator.vibrate) navigator.vibrate(50);
    }, 600);
  };

  const clearLongPress = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isExpanded || showContextMenu || isZen) return;
    setDragStartX(e.touches[0].clientX);
    startLongPress(e);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (dragStartX === null) return;
    const currentX = e.touches[0].clientX;
    const diff = currentX - dragStartX;
    if (Math.abs(diff) > 10) {
      clearLongPress();
      setIsDragging(true);
      if (diff < 0) {
         setDragCurrentX(Math.max(diff, -150));
      }
    }
  };

  const handleTouchEnd = () => {
    clearLongPress();
    if (isDragging && dragCurrentX !== null) {
       if (dragCurrentX < -80) {
         onDelete(task.id);
       }
    }
    setDragStartX(null);
    setDragCurrentX(null);
    setIsDragging(false);
  };
  
  const handleMouseDown = (e: React.MouseEvent) => {
      startLongPress(e);
  };
  
  const handleMouseUp = () => {
      clearLongPress();
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showContextMenu && itemRef.current && !itemRef.current.contains(event.target as Node)) {
        setShowContextMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showContextMenu]);

  const getTranslateStyle = () => {
    if (!isDragging || dragCurrentX === null) return {};
    return { transform: `translateX(${dragCurrentX}px)` };
  };

  const handleContextAction = (action: 'edit' | 'duplicate') => {
    setShowContextMenu(false);
    if (action === 'edit') {
       setIsExpanded(true);
    } else if (action === 'duplicate') {
       onDuplicate(task.id);
       showToast("Task duplicated", "success");
    }
  };

  // Stagger animation style
  const staggerStyle = {
    animationDelay: `${index * 50}ms`
  };

  return (
    <li 
      ref={itemRef}
      style={!isZen ? staggerStyle : {}}
      className={`
        relative group rounded-2xl transition-all duration-300 ease-out animate-in slide-in-from-bottom-2 fade-in fill-mode-backwards
        ${isExpanded || isZen
          ? 'bg-white dark:bg-stone-800 shadow-2xl ring-1 ring-black/5 z-20 scale-[1.02] my-4' 
          : ''}
        ${!isExpanded && !isDragging && !isZen ? 'hover:scale-[1.01] active:scale-[0.99]' : ''}
        overflow-hidden select-none
      `}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Swipe Delete Background */}
      {!isExpanded && !isZen && (
        <div className="absolute inset-y-0 right-0 w-full bg-gradient-to-l from-red-600 to-red-500 rounded-2xl flex items-center justify-end pr-8 shadow-inner">
           <span className="text-white font-bold text-sm tracking-widest uppercase scale-110">Delete</span>
        </div>
      )}

      <div 
        style={getTranslateStyle()}
        className={`
          relative bg-white dark:bg-stone-800 rounded-2xl transition-transform duration-150 ease-out
          ${!isExpanded && !isZen ? 'shadow-sm border border-stone-100 dark:border-stone-700/50 hover:shadow-md' : ''}
          ${task.completed && !isExpanded && !isZen ? 'bg-stone-50/80 dark:bg-stone-900/40' : ''}
          ${isZen ? 'h-[70vh] flex flex-col p-8' : ''}
        `}
      >
        <div 
          onClick={() => !isDragging && !isZen && setIsExpanded(!isExpanded)}
          className={`flex items-start gap-4 p-5 cursor-pointer ${isZen ? 'flex-col gap-6' : ''}`}
        >
          {/* Custom Checkbox Animation */}
          <button 
            onClick={handleToggle}
            className={`
              mt-0.5 flex-shrink-0 relative flex items-center justify-center transition-all duration-300 z-10
              ${isZen ? 'w-16 h-16' : 'w-6 h-6'}
              group
              `}
          >
             {/* Unchecked Ring */}
             <div className={`
                absolute inset-0 rounded-full border-2 transition-all duration-300
                ${task.completed 
                   ? 'border-transparent scale-0' 
                   : 'border-stone-300 dark:border-stone-600 group-hover:border-stone-400 group-hover:scale-110'}
             `} />
             
             {/* Checked Background & Checkmark */}
             <div className={`
                absolute inset-0 rounded-full bg-stone-800 dark:bg-stone-200 flex items-center justify-center transition-all duration-300
                ${task.completed ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}
             `}>
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={`${isZen ? 'w-8 h-8' : 'w-3.5 h-3.5'} text-white dark:text-stone-900`}>
                 <path fillRule="evenodd" d="M19.916 4.626a.75.75 0 01.208 1.04l-9 13.5a.75.75 0 01-1.154.114l-6-6a.75.75 0 011.06-1.06l5.353 5.353 8.493-12.739a.75.75 0 011.04-.208z" clipRule="evenodd" />
               </svg>
             </div>
          </button>
          
          <div className="flex-1 min-w-0 w-full">
            <div className="flex justify-between items-start gap-2">
              <h3 className={`
                text-[15px] leading-snug transition-all w-full
                ${task.completed ? 'text-stone-400 dark:text-stone-500 line-through decoration-stone-300 dark:decoration-stone-600' : 'text-stone-800 dark:text-stone-100 font-semibold'}
                ${isExpanded || isZen ? 'font-extrabold text-2xl text-black dark:text-white tracking-tight' : ''}
              `}>
                {isExpanded || isZen ? (
                  <input 
                    type="text" 
                    value={title}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-transparent focus:outline-none border-b-2 border-transparent focus:border-stone-200 dark:focus:border-stone-700 pb-1 placeholder-stone-300 dark:text-white transition-colors"
                    placeholder="Task Title"
                  />
                ) : (
                  task.title
                )}
              </h3>
              
              {/* Priority Indicator - Small Dot */}
              {!task.completed && !isExpanded && !isZen && (
                 <div className={`w-2 h-2 rounded-full flex-shrink-0 mt-2 ${PRIORITY_DOTS[task.priority]}`}></div>
              )}
            </div>

            {(!isExpanded && !isZen) && (
              <div className="flex flex-wrap items-center gap-2 mt-2">
                {task.date && (
                  <span className="text-[10px] font-medium text-stone-500 bg-stone-100 dark:bg-stone-700/50 px-2 py-0.5 rounded-md flex items-center gap-1">
                    {task.date}
                  </span>
                )}
                {task.tags && task.tags.map(tag => (
                   <span key={tag} className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${getTagColor(tag)}`}>
                     #{tag}
                   </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {(isExpanded || isZen) && (
          <div 
            className={`px-5 pb-5 pt-0 animate-in fade-in slide-in-from-top-1 duration-200 ${isZen ? 'flex-1 flex flex-col' : ''}`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Subtasks Section */}
            <div className="mb-6">
              <label className="text-[10px] font-extrabold text-stone-400 uppercase tracking-widest pl-1 mb-3 block">Checklist</label>
              <div className="space-y-3">
                {subtasks.map(sub => (
                  <div key={sub.id} className="flex items-center gap-3 group/sub">
                    <button 
                      onClick={() => toggleSubtask(sub.id)}
                      className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${sub.completed ? 'bg-stone-800 border-stone-800 dark:bg-white dark:border-white' : 'border-stone-300 hover:border-stone-400'}`}
                    >
                      {sub.completed && <div className="w-2.5 h-2.5 bg-white dark:bg-stone-900 rounded-full" />}
                    </button>
                    <span className={`text-sm flex-1 transition-colors ${sub.completed ? 'text-stone-400 line-through' : 'text-stone-700 dark:text-stone-300'}`}>{sub.title}</span>
                    <button onClick={() => deleteSubtask(sub.id)} className="opacity-0 group-hover/sub:opacity-100 text-stone-300 hover:text-red-500 transition-opacity">
                       &times;
                    </button>
                  </div>
                ))}
                <div className="flex items-center gap-3 opacity-60 hover:opacity-100 transition-opacity">
                    <div className="w-5 h-5 rounded-full border border-dashed border-stone-300"></div>
                    <input 
                      type="text" 
                      value={newSubtaskTitle}
                      onChange={(e) => setNewSubtaskTitle(e.target.value)}
                      onKeyDown={handleAddSubtask}
                      placeholder="Add step..."
                      className="w-full bg-transparent text-sm border-none p-0 focus:ring-0 placeholder-stone-400"
                    />
                </div>
              </div>
            </div>

            {/* Notes Area */}
            <div className={`mt-2 mb-6 ${isZen ? 'flex-1' : ''}`}>
               <label className="text-[10px] font-extrabold text-stone-400 uppercase tracking-widest pl-1 mb-2 block">Notes</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add details, links, or context..."
                className="w-full h-full text-sm text-stone-700 dark:text-stone-300 bg-stone-50/50 dark:bg-stone-900/50 rounded-xl p-4 min-h-[100px] resize-none focus:outline-none focus:ring-1 focus:ring-stone-200 dark:focus:ring-stone-700 transition-all leading-relaxed border-none"
              />
            </div>

            {/* Controls */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="space-y-2">
                 <label className="text-[10px] font-extrabold text-stone-400 uppercase tracking-widest pl-1">Priority</label>
                 <div className="flex gap-1 p-1 bg-stone-100 dark:bg-stone-700/50 rounded-xl">
                    {[Priority.LOW, Priority.MEDIUM, Priority.HIGH].map((p) => (
                      <button
                        key={p}
                        onClick={() => setPriority(p)}
                        className={`
                          flex-1 py-2 rounded-lg text-[10px] font-bold uppercase transition-all
                          ${priority === p 
                            ? 'bg-white dark:bg-stone-600 text-stone-900 dark:text-white shadow-sm scale-105' 
                            : 'text-stone-400 hover:text-stone-600 dark:hover:text-stone-300'}
                        `}
                      >
                        {p.charAt(0)}
                      </button>
                    ))}
                 </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-extrabold text-stone-400 uppercase tracking-widest pl-1">Repeat</label>
                 <div className="flex gap-1 p-1 bg-stone-100 dark:bg-stone-700/50 rounded-xl overflow-x-auto">
                    {[null, 'daily', 'weekly', 'monthly'].map((r) => (
                      <button
                        key={r || 'none'}
                        onClick={() => setRecurrence(r as RecurrenceType)}
                        className={`
                          flex-1 px-2 py-2 rounded-lg text-[10px] font-bold uppercase transition-all whitespace-nowrap
                          ${recurrence === r 
                            ? 'bg-white dark:bg-stone-600 text-stone-900 dark:text-white shadow-sm scale-105' 
                            : 'text-stone-400 hover:text-stone-600 dark:hover:text-stone-300'}
                        `}
                      >
                        {r ? r.charAt(0) : '-'}
                      </button>
                    ))}
                 </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-stone-100 dark:border-stone-800 mt-2">
               <button onClick={handleDelete} className="text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 px-4 py-2 rounded-lg transition-colors">Delete Task</button>
               <button onClick={handleSave} className="px-6 py-2.5 text-xs font-bold text-white bg-stone-900 dark:bg-white dark:text-black rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all">Save Changes</button>
            </div>
          </div>
        )}

        {showContextMenu && !isZen && (
           <div 
             className="absolute top-12 right-6 z-50 min-w-[180px] bg-white/90 dark:bg-stone-800/90 backdrop-blur-xl rounded-2xl shadow-2xl ring-1 ring-black/5 dark:ring-white/10 overflow-hidden animate-in zoom-in-95 duration-200 origin-top-right"
             onClick={(e) => e.stopPropagation()}
           >
             <div className="flex flex-col py-1.5">
               <button onClick={() => handleContextAction('edit')} className="flex items-center gap-3 px-4 py-3 text-left hover:bg-stone-100 dark:hover:bg-stone-700 transition-colors">
                  <span className="text-sm font-semibold text-stone-700 dark:text-stone-200">Edit Task</span>
               </button>
               <button onClick={() => handleContextAction('duplicate')} className="flex items-center gap-3 px-4 py-3 text-left hover:bg-stone-100 dark:hover:bg-stone-700 transition-colors">
                  <span className="text-sm font-semibold text-stone-700 dark:text-stone-200">Duplicate</span>
               </button>
             </div>
           </div>
        )}
      </div>
    </li>
  );
};

export const TaskList: React.FC<TaskListProps> = ({ tasks, isLoading, onDelete, onToggle, onUpdate, onDuplicate, zenMode, onExitZen }) => {
  const [zenIndex, setZenIndex] = useState(0);

  if (isLoading) {
    return <SkeletonLoader />;
  }

  if (zenMode && tasks.length > 0) {
     const currentTask = tasks[zenIndex];
     return (
       <div className="fixed inset-0 z-50 bg-[#FAFAF9] dark:bg-stone-950 flex flex-col p-6 animate-in fade-in duration-300">
          <div className="flex justify-between items-center mb-8">
             <button onClick={onExitZen} className="text-sm font-bold text-stone-500 hover:text-stone-900 transition-colors">
                ← Exit Zen Mode
             </button>
             <div className="text-xs font-bold text-stone-300">
               {zenIndex + 1} / {tasks.length}
             </div>
          </div>
          
          <div className="flex-1 flex items-center justify-center">
             <div className="w-full max-w-md">
               <TaskItem 
                 key={currentTask.id}
                 task={currentTask}
                 onDelete={() => {
                   onDelete(currentTask.id);
                   if (zenIndex >= tasks.length - 1) setZenIndex(Math.max(0, tasks.length - 2));
                 }}
                 onToggle={() => {
                   onToggle(currentTask.id);
                   if (zenIndex < tasks.length - 1) setZenIndex(zenIndex + 1);
                 }}
                 onUpdate={onUpdate}
                 onDuplicate={onDuplicate}
                 isZen={true}
               />
             </div>
          </div>

          <div className="flex justify-between mt-8 px-8">
             <button disabled={zenIndex === 0} onClick={() => setZenIndex(i => i - 1)} className="p-4 rounded-full bg-stone-100 hover:bg-stone-200 disabled:opacity-30 transition-colors">
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path fillRule="evenodd" d="M7.72 12.53a.75.75 0 010-1.06l7.5-7.5a.75.75 0 111.06 1.06L9.31 12l6.97 6.97a.75.75 0 11-1.06 1.06l-7.5-7.5z" clipRule="evenodd" /></svg>
             </button>
             <button disabled={zenIndex === tasks.length - 1} onClick={() => setZenIndex(i => i + 1)} className="p-4 rounded-full bg-stone-100 hover:bg-stone-200 disabled:opacity-30 transition-colors">
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path fillRule="evenodd" d="M16.28 11.47a.75.75 0 010 1.06l-7.5 7.5a.75.75 0 01-1.06-1.06L14.69 12 7.72 5.03a.75.75 0 011.06-1.06l7.5 7.5z" clipRule="evenodd" /></svg>
             </button>
          </div>
       </div>
     );
  }

  if (tasks.length === 0) {
    return <EmptyState />;
  }

  return (
    <ul className="space-y-3 pb-32">
      {tasks.map((task, index) => (
        <TaskItem 
          key={task.id} 
          task={task} 
          onDelete={onDelete} 
          onToggle={onToggle}
          onUpdate={onUpdate}
          onDuplicate={onDuplicate}
          index={index}
        />
      ))}
    </ul>
  );
};