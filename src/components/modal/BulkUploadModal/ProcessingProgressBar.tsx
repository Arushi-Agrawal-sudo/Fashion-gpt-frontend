import React from 'react';
import type { BulkJobState } from '@ts/BulkUpload';

interface ProcessingProgressBarProps {
  jobState: BulkJobState;
}

const ProcessingProgressBar: React.FC<ProcessingProgressBarProps> = ({
  jobState,
}) => {
  const {
    totalImages,
    processedCount,
    successCount,
    failedCount,
    duplicateCount,
    status,
  } = jobState;

  const progress = totalImages > 0 ? (processedCount / totalImages) * 100 : 0;
  const isComplete = status === 'completed';
  const hasErrors = failedCount > 0;

  return (
    <div className='border-line bg-surface rounded-xl border p-5 shadow-sm'>
      <div className='mb-4 flex items-center justify-between'>
        <h4 className='text-ink font-semibold'>
          {isComplete ? 'Processing Complete' : 'AI Analysis & Indexing...'}
        </h4>
        <div className='text-brand flex items-center gap-2 text-sm font-medium'>
          {isComplete ? (
            <span className='text-green-600'>Finished</span>
          ) : (
            <span className='animate-pulse'>
              Processing Job: {jobState.jobId || 'Queueing...'}
            </span>
          )}
        </div>
      </div>

      <div className='text-ink-muted mb-2 flex items-center justify-between text-xs font-semibold tracking-wider uppercase'>
        <span>Progress</span>
        <span>
          {processedCount} / {totalImages}
        </span>
      </div>

      <div className='bg-line relative h-3 w-full overflow-hidden rounded-full'>
        <div
          className={`absolute top-0 left-0 h-full transition-all duration-500 ${
            isComplete
              ? 'bg-green-500'
              : hasErrors
                ? 'bg-orange-500'
                : 'bg-brand'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className='divide-line mt-5 grid grid-cols-4 divide-x text-center text-sm'>
        <div className='flex flex-col'>
          <span className='text-ink-muted text-xs'>Processed</span>
          <span className='text-ink font-bold'>{processedCount}</span>
        </div>
        <div className='flex flex-col'>
          <span className='text-xs text-green-600'>Success</span>
          <span className='font-bold text-green-600'>{successCount}</span>
        </div>
        <div className='flex flex-col'>
          <span className='text-xs text-red-500'>Failed</span>
          <span className='font-bold text-red-500'>{failedCount}</span>
        </div>
        <div className='flex flex-col'>
          <span className='text-xs text-orange-500'>Duplicate</span>
          <span className='font-bold text-orange-500'>{duplicateCount}</span>
        </div>
      </div>
    </div>
  );
};

export default ProcessingProgressBar;
