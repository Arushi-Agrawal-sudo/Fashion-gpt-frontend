import type {
  ChatImage,
  Collection,
  Conversation,
  Message,
  MessageRole,
} from './Chat';

export interface PaginatedResponse<T> {
  limit: number;
  offset: number;
  results: T[];
  size: number;
  total: number;
  previous: string | null;
  next: string | null;
}

export interface PaginatedRequest {
  limit?: number;
  offset?: number;
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export interface RequestLogin {
  username: string;
  password: string;
}

export interface ResponseLogin {
  token: string;
  userId: string;
  username: string;
}

export interface UserInfo {
  userId: string;
  username: string;
}

export interface RequestCreateConversation {
  title: string;
  designerId?: string;
}

export interface RequestListConversations extends PaginatedRequest {
  designerId?: string;
}

export interface RequestChatConversation {
  query: string;
  files?: File[];
  conversationId?: string;
}

export interface RequestCreateCollection {
  userId: string;
  name: string;
  description?: string;
  coverImage?: File;
}

export interface RequestEditCollection {
  name?: string;
  description?: string;
  coverImage?: File;
}

export interface RequestShareCollection {
  target_username: string;
  action: 'add' | 'remove';
  permission?: 'view' | 'edit';
}

export interface RequestManageCollectionImage {
  imageId: string;
  collectionIdsToAdd: string[];
  collectionIdsToRemove: string[];
}

export type ResponseMessages = Message[];

export type ResponseListConversations = PaginatedResponse<Conversation>;
export type ResponseListCollections = PaginatedResponse<Collection>;
export type ResponseListImages = PaginatedResponse<ChatImage>;

export interface ResponseChat {
  [MessageRole.USER]: Message;
  [MessageRole.ASSISTANT]: Message;
  newConversation: Conversation;
}

export interface ResponseImage {
  filename: string;
  imageId: string;
  status: string;
  message: string;
  thumbnailUrl: string;
}

export interface ResponseConversationImages {
  conversationId: string;
  total: number;
  successful: number;
  failed: number;
  results: ResponseImage[];
  message: string;
}