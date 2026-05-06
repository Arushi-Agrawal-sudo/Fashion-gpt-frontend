import React, { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Dropzone from './Dropzone';
import PreviewGrid from './PreviewGrid';
import UploadProgressBar from './UploadProgressBar';
import ProcessingProgressBar from './ProcessingProgressBar';
import ResultsSummary from './ResultsSummary';
import type { PreviewImage } from '@ts/BulkUpload';
import Modal from '@components/modal';
import { IoMdClose } from 'react-icons/io';
import { useAppDispatch, useAppSelector } from '../../../store';
import { ROUTES } from '@constants/routes';
import {
  addImages,
  removeImage,
  resetBulkUpload,
  uploadFilesThunk,
} from '../../../store/reducers/bulkUpload';
import { setCurrentConversationId } from '../../../store/reducers/messages';

/**
 * BulkUploadModal
 * ------------------------------------------------------------------
 * Dummy container purely for UI demonstration as requested.
 * Does not contain real backend integration. Replicates the states.
 */
const BulkUploadModal: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { images, uploadProgress, jobState } = useAppSelector(
    (state) => state.bulkUpload,
  );

  const handleFilesAdded = useCallback(
    (files: File[]) => {
      // Basic mock logic just to show the UI reacting
      const newImages: PreviewImage[] = files.map((file, index) => ({
        id: `${Date.now()}-${index}`,
        name: file.name,
        size: file.size,
        previewUrl: URL.createObjectURL(file), // Free memory later in real app
        file,
        status: 'pending',
        progress: 0,
      }));

      dispatch(addImages(newImages));
    },
    [dispatch],
  );

  const handleRemoveImage = useCallback(
    (id: string) => {
      dispatch(removeImage(id));
    },
    [dispatch],
  );

  const handleUploadClick = useCallback(() => {
    dispatch(uploadFilesThunk());
  }, [dispatch]);

  const resetState = useCallback(() => {
    dispatch(resetBulkUpload());
  }, [dispatch]);

  const handleChatAboutImages = useCallback(() => {
    const conversationId = jobState.uploadedConversationId;
    if (!conversationId) return;
    Modal.close();
    dispatch(resetBulkUpload());
    dispatch(setCurrentConversationId(conversationId));
    navigate(`${ROUTES.CHAT}/${conversationId}`);
  }, [jobState.uploadedConversationId, dispatch, navigate]);

  const isUploading = jobState.status === 'uploading';
  const isProcessing = jobState.status === 'processing';
  const isCompleted = jobState.status === 'completed';

  return (
    <div
      className='bg-surface relative flex max-h-[90vh] w-[95vw] max-w-5xl flex-col overflow-hidden rounded-4xl shadow-2xl ring-1 ring-black/5 dark:ring-white/10'
      onClick={(e) => e.stopPropagation()}
    >
      <header className='border-line/40 bg-surface/50 flex flex-row items-center justify-between border-b px-8 py-6 backdrop-blur-md'>
        <p className='text-ink text-xl font-semibold tracking-tight md:text-2xl'>
          Bulk Image Upload
        </p>
        <button
          onClick={() => Modal.close()}
          className='hover:bg-line text-ink-muted hover:text-ink flex h-10 w-10 items-center justify-center rounded-full transition-all'
        >
          <IoMdClose className='text-2xl' />
        </button>
      </header>

      <main className='scrollbar relative flex w-full flex-1 flex-col overflow-y-auto px-6 py-6 pb-32 md:px-10 lg:px-12'>
        <div className='mx-auto flex w-full flex-col gap-8'>
          {/* Top Section: Dropzone or Summary */}
          {isCompleted ? (
            <ResultsSummary
              jobState={jobState}
              onUploadMore={resetState}
              conversationId={jobState.uploadedConversationId}
              onChat={handleChatAboutImages}
            />
          ) : images.length === 0 ? (
            <Dropzone
              onFilesAdded={handleFilesAdded}
              disabled={isUploading || isProcessing}
            />
          ) : null}

          {/* Progress Section */}
          {(isUploading ||
            isProcessing ||
            (isCompleted && images.length > 0)) && (
            <div className='flex flex-col gap-6'>
              {isUploading && (
                <div className='border-line bg-surface rounded-xl border p-5 shadow-sm'>
                  <UploadProgressBar
                    progress={uploadProgress}
                    isProcessing={isUploading}
                  />
                </div>
              )}

              {(isProcessing || isCompleted) && (
                <ProcessingProgressBar jobState={jobState} />
              )}
            </div>
          )}

          {/* Grid Preview Section */}
          {images.length > 0 && !isCompleted && (
            <>
              <PreviewGrid
                images={images}
                onRemoveImage={handleRemoveImage}
              />

              {/* Floating Action Dock */}
              <div className='absolute bottom-10 left-1/2 z-50 flex -translate-x-1/2 flex-row items-center justify-center gap-3 rounded-[2.5rem] border border-[#EDEDED] bg-[#FCFCFC]/90 p-2 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl'>
                {/* Inline Dropzone / Add More Button */}
                <div
                  className='relative flex items-center justify-center'
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (isUploading || isProcessing) return;
                    const droppedFiles = Array.from(
                      e.dataTransfer.files,
                    ).filter((file) => file.type.startsWith('image/'));
                    if (droppedFiles.length > 0) handleFilesAdded(droppedFiles);
                  }}
                >
                  <input
                    type='file'
                    multiple
                    accept='image/*'
                    className='absolute inset-0 z-50 h-14 w-14 cursor-pointer opacity-0 disabled:cursor-not-allowed'
                    onChange={(e) => {
                      if (isUploading || isProcessing) return;
                      if (e.target.files) {
                        const selectedFiles = Array.from(e.target.files).filter(
                          (file) => file.type.startsWith('image/'),
                        );
                        if (selectedFiles.length > 0)
                          handleFilesAdded(selectedFiles);
                      }
                    }}
                  />
                  <button
                    type='button'
                    disabled={isUploading || isProcessing}
                    className='flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#FFFFFF] text-[#333333] shadow-sm transition-all hover:scale-105 hover:bg-[#F5F5F5] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50'
                    title='Add more images'
                  >
                    <span className='mb-0.5 text-[28px] leading-none font-medium'>
                      +
                    </span>
                  </button>
                </div>

                {/* Upload Action Button */}
                <button
                  onClick={handleUploadClick}
                  disabled={isUploading || isProcessing}
                  className='relative flex h-[52px] items-center justify-center overflow-hidden rounded-4xl bg-[#2B2B2B] px-10 font-medium tracking-wide text-[#FFFFFF] shadow-[0_4px_14px_rgba(43,43,43,0.25)] transition-all hover:bg-[#1A1A1A] hover:shadow-[0_6px_20px_rgba(43,43,43,0.23)] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#E0E0E0] disabled:text-[#A0A0A0] disabled:shadow-none'
                >
                  {/* Progress Slider Background */}
                  {(isUploading || isProcessing) && (
                    <div
                      className='absolute inset-0 left-0 bg-[#A0A0A0]/30 transition-all duration-300'
                      style={{
                        width: `${isUploading ? uploadProgress : 100}%`,
                      }}
                    />
                  )}

                  <span
                    className={`relative z-10 transition-colors ${isUploading || isProcessing ? 'text-[#333333]' : ''}`}
                  >
                    {isUploading
                      ? `Uploading... ${uploadProgress}%`
                      : isProcessing
                        ? 'Processing AI...'
                        : `Upload Images`}
                  </span>
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default BulkUploadModal;
