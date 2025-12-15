
export enum Priority {
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW'
}

export type RecurrenceType = 'daily' | 'weekly' | 'monthly' | 'yearly' | null;

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  date?: string; 
  priority: Priority;
  recurrence?: RecurrenceType;
  tags?: string[];
  subtasks?: SubTask[]; // Feature: Subtasks
  completed: boolean;
  createdAt: number;
  completedAt?: number; // Feature: Analytics
}

export interface Persona {
  id: string;
  name: string;
  description: string;
  systemInstruction: string;
  voiceName: string; 
}

export interface ParsedResponse {
  task: {
    title: string;
    description?: string;
    priority: Priority;
    date?: string;
    recurrence?: RecurrenceType;
    tags?: string[];
  } | null;
  confirmationText: string;
}

export type SortField = 'createdAt' | 'priority' | 'date';
export type SortDirection = 'asc' | 'desc';

export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

export type FilterType = 'all' | 'active' | 'completed' | 'high' | 'medium' | 'low';
