export type Priority = 'Low' | 'Medium' | 'High';

export interface ToDoTask {
  id: string;
  title: string;
  description: string;
  date: string; // format YYYY-MM-DD
  time: string; // format HH:MM
  priority: Priority;
  completed: boolean;
  isTriggered?: boolean; // alarm is active
  alarmSnoozed?: boolean; // did user quiet the current alarm cycle?
}

export type Theme = 'light' | 'dark';

export type FilterType = 'All' | 'Completed' | 'Pending';
