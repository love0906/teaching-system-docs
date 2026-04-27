import { Message } from './message';

export interface Conversation {
  id: string;
  courseId: number;
  topic?: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ConversationListItem {
  id: string;
  courseId: number;
  topic?: string;
  lastMessage?: string;
  messageCount: number;
  createdAt: Date;
  updatedAt: Date;
}
