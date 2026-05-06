export type UploadStatus =
  | 'idle'
  | 'uploading'
  | 'processing'
  | 'completed'
  | 'error';

export type ImageStatus =
  | 'pending'
  | 'uploading'
  | 'success'
  | 'error'
  | 'duplicate';

export interface PreviewImage {
  id: string;
  name: string;
  size: number;
  previewUrl: string;
  file?: File; // Optional since it's just UI representation
  status: ImageStatus;
  progress: number;
}

export interface BulkJobState {
  jobId: string | null;
  totalImages: number;
  processedCount: number;
  successCount: number;
  failedCount: number;
  duplicateCount: number;
  status: UploadStatus;
  uploadedConversationId: string | null;
}
