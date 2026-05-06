import type { Conversation, Message } from './Chat';

export enum StreamingTypeEnum {
  ERROR = 'error',
  STATUS = 'status',
  CONTENT = 'content',
  CONVERSATION = 'conversation',
  MESSAGES = 'messages',
  MESSAGE_CONTENT = 'messageContent',
}

export interface StreamingError {
  data: string;
  type: StreamingTypeEnum.ERROR;
}

export interface StreamingStatus {
  data: string;
  type: StreamingTypeEnum.STATUS;
}

export interface StreamingContent {
  data: string;
  type: StreamingTypeEnum.CONTENT;
}

export interface StreamingCustom<
  TName extends StreamingTypeEnum,
  TData extends object = {},
> {
  type: TName;
  data: TData;
}

export type StreamingMessageContent = StreamingCustom<
  StreamingTypeEnum.MESSAGE_CONTENT,
  { messageId: string; text: string }
>;
export type StreamingConversation = StreamingCustom<
  StreamingTypeEnum.CONVERSATION,
  Conversation
>;

export interface StreamingMessagesData {
  user: Message;
  assistant: Message;
}

export type StreamingMessages = StreamingCustom<
  StreamingTypeEnum.MESSAGES,
  StreamingMessagesData
>;

export type StreamingModel =
  | StreamingError
  | StreamingStatus
  | StreamingContent
  | StreamingMessageContent
  | StreamingConversation
  | StreamingMessages;
