import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { PreviewImage, BulkJobState, ImageStatus } from '@ts/BulkUpload';
import type { RootState } from '../index';
import { API_URLS } from '@constants/api';
import { apiCreateConversation } from '@network/apiCalls';
import { setAddNewConversation } from './messages';

export interface BulkUploadState {
  images: PreviewImage[];
  uploadProgress: number;
  jobState: BulkJobState;
}

const initialState: BulkUploadState = {
  images: [],
  uploadProgress: 0,
  jobState: {
    jobId: null,
    totalImages: 0,
    processedCount: 0,
    successCount: 0,
    failedCount: 0,
    duplicateCount: 0,
    status: 'idle',
    uploadedConversationId: null,
  },
};

export const bulkUploadSlice = createSlice({
  name: 'bulkUpload',
  initialState,
  reducers: {
    setImages: (state, action: PayloadAction<PreviewImage[]>) => {
      state.images = action.payload;
    },
    addImages: (state, action: PayloadAction<PreviewImage[]>) => {
      state.images.push(...action.payload);
    },
    removeImage: (state, action: PayloadAction<string>) => {
      state.images = state.images.filter((img) => img.id !== action.payload);
    },
    setUploadProgress: (state, action: PayloadAction<number>) => {
      state.uploadProgress = action.payload;
    },
    updateJobState: (state, action: PayloadAction<Partial<BulkJobState>>) => {
      state.jobState = { ...state.jobState, ...action.payload };
    },
    updateImageStatus: (
      state,
      action: PayloadAction<{ index: number; status: ImageStatus }>,
    ) => {
      if (state.images[action.payload.index]) {
        state.images[action.payload.index].status = action.payload.status;
      }
    },
    resetBulkUpload: () => initialState,
  },
});

export const {
  setImages,
  addImages,
  removeImage,
  setUploadProgress,
  updateJobState,
  updateImageStatus,
  resetBulkUpload,
} = bulkUploadSlice.actions;

// ---------------------------------------------------------------------------
// uploadFilesThunk
// ---------------------------------------------------------------------------
// Always creates a FRESH conversation for each bulk upload session so that
// the chat is scoped exclusively to the images just uploaded — not to any
// previous upload or existing conversation.
//
// Flow:
//  1. Create a new conversation via the API (always fresh).
//  2. Append conversation_id to FormData before POSTing.
//  3. Backend indexes images in Azure Search under that conversation_id.
//  4. Store uploadedConversationId in state so the modal can show a
//     "Chat about these images" button.
// ---------------------------------------------------------------------------
export const uploadFilesThunk = createAsyncThunk<
  void,
  void,
  { state: RootState }
>('bulkUpload/uploadFiles', async (_, { getState, dispatch }) => {
  const { images } = getState().bulkUpload;

  if (images.length === 0) return;

  dispatch(
    updateJobState({
      status: 'uploading',
      totalImages: images.length,
      processedCount: 0,
      successCount: 0,
      failedCount: 0,
      duplicateCount: 0,
      uploadedConversationId: null,
    }),
  );
  dispatch(setUploadProgress(0));

  // Always create a FRESH conversation for this upload session so the chat
  // is scoped exclusively to the images just uploaded.
  let conversationId: string | undefined;
  try {
    const newConversation = await apiCreateConversation({
      title: `Analyzing ${images.length} uploaded image${images.length > 1 ? 's' : ''}`,
    });
    conversationId = newConversation.conversationId ?? undefined; // ← FIXED: was string | undefined, now safely narrowed
    dispatch(updateJobState({ uploadedConversationId: conversationId }));
    dispatch(setAddNewConversation(newConversation));
  } catch (err) {
    console.warn('Could not create conversation for bulk upload:', err);
  }

  // Build FormData — include conversation_id so backend scopes indexing
  const formData = new FormData();
  images.forEach((img) => {
    if (img.file) formData.append('files', img.file);
  });
  if (conversationId) {
    formData.append('conversation_id', conversationId);
  }

  // Read auth token from localStorage to authenticate the raw fetch call
  const AUTH_STORAGE_KEY = 'fashion_gpt_auth';
  let authToken: string | null = null;
  try {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    if (stored) authToken = (JSON.parse(stored) as { token: string }).token;
  } catch {}

  const baseUrl =
    (import.meta as any).env?.VITE_API_BASE_URL ?? 'http://localhost:8000';
  const url = `${baseUrl}${API_URLS.IMAGES_URL.BULK_UPLOAD}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      body: formData,
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
    });

    if (!response.ok || !response.body) {
      throw new Error(`Server returned ${response.status}`);
    }

    dispatch(setUploadProgress(10));
    dispatch(updateJobState({ status: 'processing' }));

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    let successCount = 0;
    let failedCount = 0;
    let duplicateCount = 0;
    let processedCount = 0;
    const total = images.length;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;

        try {
          const json = JSON.parse(trimmed.slice(5).trim());

          if (json.done) {
            dispatch(
              updateJobState({
                status: 'completed',
                processedCount: json.summary?.total ?? total,
                successCount: json.summary?.successful ?? successCount,
                failedCount: json.summary?.failed ?? failedCount,
                duplicateCount,
              }),
            );
            dispatch(setUploadProgress(100));
          } else if (json.result) {
            processedCount = json.processed ?? processedCount + 1;
            const status: string = json.result.status ?? '';

            if (status === 'success') successCount++;
            else if (status === 'failed') failedCount++;
            else if (status === 'duplicate') duplicateCount++;

            const idx = images.findIndex(
              (img) => img.name === json.result.filename,
            );
            if (idx !== -1) {
              dispatch(
                updateImageStatus({
                  index: idx,
                  status:
                    status === 'success'
                      ? 'success'
                      : status === 'duplicate'
                        ? 'success'
                        : 'error',
                }),
              );
            }

            const progress = Math.min(
              10 + Math.round((processedCount / total) * 85),
              95,
            );
            dispatch(setUploadProgress(progress));
            dispatch(
              updateJobState({
                processedCount,
                successCount,
                failedCount,
                duplicateCount,
              }),
            );
          }
        } catch {
          // Malformed SSE line — ignore
        }
      }
    }
  } catch (err: any) {
    console.error('Bulk upload failed:', err);
    dispatch(updateJobState({ status: 'error' }));
  }
});

export default bulkUploadSlice.reducer;