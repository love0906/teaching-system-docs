export type MessageRole = 'user' | 'assistant';

export interface Source {
  id: string;
  title: string;
  type: 'question' | 'lecture_note' | 'textbook' | 'assignment';
  url?: string;
  excerpt?: string;
}

export interface MessageMetadata {
  sources?: Source[];
  confidence?: number;
  intent?: string;
  knowledgePoints?: number[];
}

export interface MessageFeedback {
  rating?: number;
  text?: string;
  isHelpful?: boolean;
}

export interface Message {
  id: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  metadata?: MessageMetadata;
  feedback?: MessageFeedback;
  isStreaming?: boolean;
}
