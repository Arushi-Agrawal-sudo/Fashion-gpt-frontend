export enum MessageRole {
  USER = 'user',
  ASSISTANT = 'assistant',
}

export enum MessageType {
  RESPONSE = 'response',
  LOADING = 'loading',
  ERROR = 'error',
}

interface Thumbnail {
  size: string;
  url: string;
}

export interface ChatImage {
  collectionIds: string[];
  conversationId: string;
  description: string;
  expiry: number;
  filename: string;
  imageId: string;
  originalUrl: string;
  thumbnails: Thumbnail[];
  uploadedAt: number;
  isLocal?: boolean;
  sourceUrl?: string;  // Article/page URL for Google/Vogue/Elle results
}

export interface Conversation {
  createdAt: number;
  designerId: string;
  conversationId: string;
  imageCount: number;
  messageCount: number;
  title: string;
  updatedAt: number;
  description?: string;
}

export interface LoadingMessage {
  messageId: string;
  createdAt: number;
  loading?: boolean;
  type: MessageType.LOADING;
}

export interface Message {
  conversationId: string;
  createdAt: number;
  messageId: string;
  role: MessageRole;
  text?: string;
  images?: Partial<ChatImage>[];
  isOptimistic?: boolean;
  type: MessageType.RESPONSE;
}

export interface ErrorMessage {
  message: string;
  messageId: string;
  isNetworkError?: boolean;
  retryPayload?: any;
  code?: string;
  role?: MessageRole;
  createdAt?: number;
  type: MessageType.ERROR;
}

export type AllMessages = Message | ErrorMessage | LoadingMessage;

export interface MessageSection {
  displayTime: string;
  messages: AllMessages[];
}

export interface Collection {
  collectionId: string;
  name: string;
  isShared: boolean;
  sharedWith: string[];
  sharedPermissions?: Record<string, 'view' | 'edit'>;
  userId: string;
  createdAt: number;
  updatedAt: number;
  description: string;
  imageCount: number;
  coverImage?: ChatImage;
}