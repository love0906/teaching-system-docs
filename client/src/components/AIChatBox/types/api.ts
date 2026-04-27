import { Message, Conversation } from '.';

export interface SendMessageRequest {
  conversationId: string;
  content: string;
  courseId: number;
}

export interface SendMessageResponse {
  message: Message;
  stream?: ReadableStream<Uint8Array>;
}

export interface GetConversationRequest {
  conversationId: string;
}

export interface GetConversationResponse {
  conversation: Conversation;
}

export interface CreateConversationRequest {
  courseId: number;
  topic?: string;
}

export interface CreateConversationResponse {
  conversation: Conversation;
}

export interface ListConversationsRequest {
  courseId: number;
  limit?: number;
  offset?: number;
}

export interface ListConversationsResponse {
  conversations: Conversation[];
  total: number;
}

export interface SubmitFeedbackRequest {
  messageId: string;
  rating: number;
  text?: string;
}

export interface SubmitFeedbackResponse {
  success: boolean;
}
