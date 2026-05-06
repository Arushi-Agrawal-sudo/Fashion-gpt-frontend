import type { AxiosRequestConfig } from 'axios';

import { API_URLS } from '@constants/api';
import type {
  RequestChatConversation,
  RequestCreateConversation,
  RequestListConversations,
  ResponseMessages,
  ResponseConversationImages,
  ResponseListConversations,
  ResponseChat,
  PaginatedRequest,
  ResponseListCollections,
  RequestManageCollectionImage,
  ResponseListImages,
  RequestCreateCollection,
  RequestEditCollection,
  RequestShareCollection,
  RequestLogin,
  ResponseLogin,
  UserInfo,
} from '@ts/api';
import type { MoodboardRequest, MoodboardResponse } from '@ts/Moodboard';

import { _delete, _get, _patch, _post } from './instanceMethods';
import type { ChatImage, Collection, Conversation } from '@ts/Chat';

const { CONVERSATIONS_URL, IMAGES_URL, COLLECTION_URL, MOODBOARD_URL, AUTH_URL } =
  API_URLS;

export const apiLogin = async (body: RequestLogin) => {
  return await _post<ResponseLogin>(AUTH_URL.LOGIN, body);
};

export const apiListUsers = async (config?: AxiosRequestConfig) => {
  return await _get<UserInfo[]>(AUTH_URL.USERS, config);
};

export const apiGenerateMoodboard = async (
  body: MoodboardRequest,
  config?: AxiosRequestConfig,
) => {
  return await _post<MoodboardResponse>(MOODBOARD_URL.GENERATE, body, config);
};

export const apiCreateConversation = async (
  body: RequestCreateConversation,
  config?: AxiosRequestConfig,
) => {
  const response = await _post<
    Conversation,
    RequestCreateConversation | undefined
  >(CONVERSATIONS_URL.CONVERSATIONS, body, { ...config });

  return response;
};

export const apiListConversations = async (
  params?: RequestListConversations,
  config?: AxiosRequestConfig,
) => {
  const response = await _get<
    ResponseListConversations,
    RequestListConversations | undefined
  >(CONVERSATIONS_URL.CONVERSATIONS, { ...config, params });

  return response;
};

export const apiListCollections = async (
  params?: PaginatedRequest,
  config?: AxiosRequestConfig,
) => {
  return await _get<ResponseListCollections, PaginatedRequest | undefined>(
    COLLECTION_URL.COLLECTIONS,
    { ...config, params },
  );
};

export const apiGetConversation = async (
  conversationId: string,
  config?: AxiosRequestConfig,
) => {
  return await _get<Conversation>(
    CONVERSATIONS_URL.CONVERSATIONS_ID(conversationId),
    config,
  );
};

export const apiGetCollection = async (
  collectionId: string,
  config?: AxiosRequestConfig,
) => {
  return await _get<Collection>(COLLECTION_URL.DETAILS(collectionId), config);
};

export const apiDeleteConversation = (
  conversationId: string,
  config?: AxiosRequestConfig,
) => {
  return _delete(CONVERSATIONS_URL.CONVERSATIONS_ID(conversationId), config);
};

export const apiGetConversationMessages = async (
  conversationId: string,
  config?: AxiosRequestConfig,
) => {
  const response = await _get<ResponseMessages>(
    CONVERSATIONS_URL.MESSAGES(conversationId),
    config,
  );

  return response;
};

export const apiUploadConversationImages = async (
  conversationId: string,
  files: File[],
  config?: AxiosRequestConfig,
) => {
  const formData = new FormData();

  files.forEach((file) => formData.append('files', file));

  const response = await _post<ResponseConversationImages>(
    CONVERSATIONS_URL.UPLOAD_IMAGES(conversationId),
    formData,
    {
      ...config,
      headers: { ...config?.headers, 'Content-Type': 'multipart/form-data' },
    },
  );

  return response;
};

export const apiChatConversation = async (
  { query, conversationId, files = [] }: RequestChatConversation,
  config?: AxiosRequestConfig,
) => {
  const formData = new FormData();
  formData.append('query', query);

  files.forEach((file) => formData.append('files', file));

  const response = await _post<ResponseChat>(
    CONVERSATIONS_URL.CHAT(conversationId),
    formData,
    {
      ...config,
      headers: { ...config?.headers, 'Content-Type': 'multipart/form-data' },
    },
  );

  return response;
};

export const apiGetImageById = async (
  imageId: string,
  config?: AxiosRequestConfig,
) => {
  return await _get<ChatImage>(IMAGES_URL.GET(imageId), config);
};

export const apiCreateCollection = async (
  body: RequestCreateCollection,
  config?: AxiosRequestConfig,
) => {
  const formData = new FormData();
  formData.append('userId', body.userId);
  formData.append('name', body.name);
  if (body.description) formData.append('description', body.description);
  if (body.coverImage) formData.append('coverImage', body.coverImage);

  return await _post<Collection>(COLLECTION_URL.COLLECTIONS, formData, {
    ...config,
    headers: { ...config?.headers, 'Content-Type': 'multipart/form-data' },
  });
};

export const apiEditCollection = async (
  collectionId: string,
  body: RequestEditCollection,
  config?: AxiosRequestConfig,
) => {
  const formData = new FormData();
  if (body.name) formData.append('name', body.name);
  if (body.description !== undefined)
    formData.append('description', body.description ?? '');
  if (body.coverImage) formData.append('coverImage', body.coverImage);

  return await _patch<Collection>(
    COLLECTION_URL.DETAILS(collectionId),
    formData,
    {
      ...config,
      headers: { ...config?.headers, 'Content-Type': 'multipart/form-data' },
    },
  );
};

export const apiManageImageInCollection = async (
  body: RequestManageCollectionImage,
  config?: AxiosRequestConfig,
) => {
  return await _post<string>(COLLECTION_URL.MANAGE_IMAGE, body, config);
};

export const apiImageCollectionIds = async (
  imageId: string,
  config?: AxiosRequestConfig,
) => {
  return await _get<string[]>(
    COLLECTION_URL.IMAGE_COLLECTION_IDS(imageId),
    config,
  );
};

export const apiCollectionImages = async (
  collectionId: string,
  params?: PaginatedRequest,
  config?: AxiosRequestConfig,
) => {
  return await _get<ResponseListImages>(COLLECTION_URL.IMAGES(collectionId), {
    ...config,
    params,
  });
};

export const apiDeleteCollection = (
  collectionId: string,
  config?: AxiosRequestConfig,
) => {
  return _delete(COLLECTION_URL.DETAILS(collectionId), config);
};

export const apiShareCollection = async (
  collectionId: string,
  body: RequestShareCollection,
  config?: AxiosRequestConfig,
) => {
  return await _post<Collection>(
    COLLECTION_URL.SHARE(collectionId),
    body,
    config,
  );
};

export const apiRemoveImageFromCollection = (
  collectionId: string,
  imageId: string,
  config?: AxiosRequestConfig,
) => {
  return _delete(COLLECTION_URL.REMOVE_IMAGE(collectionId, imageId), config);
};