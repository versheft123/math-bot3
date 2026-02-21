export interface Message {
  id: string;
  role: 'user' | 'bot';
  content: string;
  timestamp: Date;
  imageUrl?: string;
}

export interface UserStats {
  userId: string;
  freeTasksUsed: number;
  isPremium: boolean;
}

export const FREE_LIMIT = 10;
export const PREMIUM_PRICE = 79;
export const OWNER_CONTACT = "@Worjemw";