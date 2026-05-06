import type { AxiosRequestConfig } from 'axios';

import { API_URLS } from '@constants/api';
import type { RequestChatConversation } from '@ts/api';
import type { StreamingModel } from '@ts/stream';

import { _postForm } from './instanceMethods';

const { CONVERSATIONS_URL } = API_URLS;

interface StreamCallbacks {
  onChunk: (chunk: StreamingModel) => void;
  onComplete: () => void;
  onError: (error: any) => void;
}

export const streamChatConversation = async (
  { query, conversationId, files = [] }: RequestChatConversation,
  callbacks: StreamCallbacks,
  config?: AxiosRequestConfig,
) => {
  const { onChunk, onComplete, onError } = callbacks;
  const formData = new FormData();

  formData.append('query', query);
  files.forEach((file) => formData.append('files', file));

  let buffer = '';
  let lastProcessedLength = 0;

  const processChunk = (chunk: string) => {
    buffer += chunk;

    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const jsonStr = line.trim();
        if (jsonStr.startsWith('data: {') && jsonStr.endsWith('}')) {
          const chunkResponse: StreamingModel = JSON.parse(
            jsonStr.substring(6),
          );
          onChunk(chunkResponse);
        }
      } catch (e) {
        console.error('Error parsing SSE line', line, e);
      }
    }
  };

  try {
    await _postForm(CONVERSATIONS_URL.CHAT(conversationId), formData, {
      ...config,
      responseType: 'text',
      onDownloadProgress: (progressEvent) => {
        const xhr = progressEvent.event?.target as XMLHttpRequest;
        if (xhr) {
          const responseText = xhr.responseText;
          const newChunk = responseText.slice(lastProcessedLength);
          lastProcessedLength = responseText.length;
          processChunk(newChunk);
        }
      },
    });

    onComplete();
  } catch (error) {
    console.error('Streaming error:', error);
    onError(error);
  }
};
