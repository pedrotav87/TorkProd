export enum Tab {
  CORTEX = 'Cortex',
  WORKOUT = 'Workout',
  NUTRITION = 'Nutrition',
  LIBRARY = 'Library',
  PROFILE = 'Profile'
}

export interface UserStats {
  weight: number;
  bodyFat: number;
  activeGoals: number;
  workoutsThisWeek: number;
}

export interface ActivityLog {
  id: string;
  type: 'weight' | 'cardio' | 'lift';
  value: string;
  date: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}