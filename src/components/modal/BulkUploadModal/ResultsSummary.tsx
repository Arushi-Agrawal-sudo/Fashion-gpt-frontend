import React from 'react';
import type { BulkJobState } from '@ts/BulkUpload';
import { FiCheckCircle, FiAlertTriangle, FiXCircle, FiMessageSquare } from 'react-icons/fi';

interface ResultsSummaryProps {
  jobState: BulkJobState;
  onUploadMore: () => void;
  conversationId?: string | null;
  onChat?: () => void;
}

const ResultsSummary: React.FC<ResultsSummaryProps> = ({
  jobState,
  onUploadMore,
  conversationId,
  onChat,
}) => {
  const { totalImages, successCount, failedCount, duplicateCount } = jobState;

  return (
    <div className='bg-surface border-line mt-4 flex flex-col items-center justify-center rounded-2xl border p-8 text-center shadow'>
      <div className='mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30'>
        <FiCheckCircle className='h-8 w-8 text-green-600' />
      </div>

      <h2 className='text-ink mb-2 text-2xl font-bold'>Upload Complete!</h2>
      <p className='text-ink-muted mb-8 text-sm'>
        Processed <strong>{totalImages}</strong> images successfully.
      </p>

      <div className='mb-8 grid w-full max-w-sm grid-cols-1 gap-4 sm:grid-cols-3'>
        <div className='flex flex-col items-center rounded-xl border border-green-100 bg-green-50/50 p-4 dark:border-green-800/30 dark:bg-green-900/10'>
          <span className='mb-1 text-xl font-bold text-green-600'>
            {successCount}
          </span>
          <span className='text-ink-muted text-xs font-semibold tracking-wider uppercase'>
            Indexed
          </span>
        </div>

        <div className='flex flex-col items-center rounded-xl border border-orange-100 bg-orange-50/50 p-4 dark:border-orange-800/30 dark:bg-orange-900/10'>
          <span className='mb-1 flex items-center gap-1 text-xl font-bold text-orange-500'>
            {duplicateCount > 0 && <FiAlertTriangle className='h-4 w-4' />}
            {duplicateCount}
          </span>
          <span className='text-ink-muted text-xs font-semibold tracking-wider uppercase'>
            Duplicate
          </span>
        </div>

        <div className='flex flex-col items-center rounded-xl border border-red-100 bg-red-50/50 p-4 dark:border-red-800/30 dark:bg-red-900/10'>
          <span className='mb-1 flex items-center gap-1 text-xl font-bold text-red-500'>
            {failedCount > 0 && <FiXCircle className='h-4 w-4' />}
            {failedCount}
          </span>
          <span className='text-ink-muted text-xs font-semibold tracking-wider uppercase'>
            Failed
          </span>
        </div>
      </div>

      <div className='flex flex-col items-center gap-3 sm:flex-row sm:justify-center'>
        {conversationId && onChat && successCount > 0 && (
          <button
            onClick={onChat}
            className='flex items-center gap-2 rounded-lg bg-green-600 px-8 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-green-700'
          >
            <FiMessageSquare className='h-4 w-4' />
            Chat about these images
          </button>

        )}
        <button
          onClick={onUploadMore}
          className='bg-brand hover:bg-brand/90 rounded-lg px-8 py-3 font-semibold text-white shadow-sm transition-colors'
        >
          Upload More Images
        </button>
      </div>
    </div>
  );
};

export default ResultsSummary;
