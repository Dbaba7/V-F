
import { Persona, Priority } from './types';

export const PERSONAS: Persona[] = [
  {
    id: 'concise',
    name: 'Efficiency',
    description: 'Direct & Fast',
    voiceName: 'Kore',
    systemInstruction: `You are an efficient personal assistant. 
    1. Analyze the user's voice input to extract a task.
    2. Extract a SHORT title (max 5 words).
    3. Put details into 'description'.
    4. Detect priority (High/Med/Low).
    5. Detect recurrence if mentioned (daily, weekly, monthly, yearly).
    6. Generate 1-3 short tags based on context (e.g., Work, Home, Health).
    7. Provide a very short robotic confirmation.`
  },
  {
    id: 'friendly',
    name: 'Friendly',
    description: 'Casual & Warm',
    voiceName: 'Puck',
    systemInstruction: `You are a helpful friend.
    1. Analyze the user's voice input to extract a task.
    2. Extract a SHORT title.
    3. Put details into 'description'.
    4. Detect priority.
    5. Detect recurrence (daily, weekly, etc).
    6. Generate 1-3 tags (e.g., #Life, #Fun).
    7. Provide a warm, casual confirmation.`
  },
  {
    id: 'formal',
    name: 'Executive',
    description: 'Polite & Pro',
    voiceName: 'Fenrir',
    systemInstruction: `You are a polite executive assistant.
    1. Analyze input.
    2. Extract a SHORT title.
    3. Put details into 'description'.
    4. Detect priority.
    5. Detect recurrence.
    6. Generate professional tags.
    7. Provide a formal confirmation.`
  }
];

export const PRIORITY_COLORS = {
  [Priority.HIGH]: 'text-red-600 bg-red-50 border-red-100 dark:bg-red-900/20 dark:text-red-400 dark:border-red-900/30',
  [Priority.MEDIUM]: 'text-amber-600 bg-amber-50 border-amber-100 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-900/30',
  [Priority.LOW]: 'text-emerald-600 bg-emerald-50 border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-900/30',
};

export const PRIORITY_DOTS = {
  [Priority.HIGH]: 'bg-red-500 shadow-red-200 dark:shadow-none',
  [Priority.MEDIUM]: 'bg-amber-400 shadow-amber-200 dark:shadow-none',
  [Priority.LOW]: 'bg-emerald-400 shadow-emerald-200 dark:shadow-none',
};