import React from 'react';

interface UploadProgressBarProps {
  progress: number; // 0 to 100
  label?: string;
  isProcessing?: boolean;
}

const UploadProgressBar: React.FC<UploadProgressBarProps> = ({
  progress,
  label = 'Uploading chunks to storage...',
  isProcessing = false,
}) => {
  return (
    <div className='flex w-full flex-col gap-2'>
      <div className='flex items-center justify-between text-sm font-medium'>
        <span className={isProcessing ? 'text-brand' : 'text-ink'}>
          {label}
        </span>
        <span className={isProcessing ? 'text-brand' : 'text-ink-muted'}>
          {Math.round(progress)}%
        </span>
      </div>
      <div className='bg-line relative h-2.5 w-full overflow-hidden rounded-full'>
        <div
          className={`absolute top-0 left-0 h-full transition-all duration-300 ease-out ${
            isProcessing ? 'bg-brand' : 'bg-blue-500'
          }`}
          style={{ width: `${progress}%` }}
        >
          {/* Animated shimmer effect for active processing */}
          {progress > 0 && progress < 100 && (
            <div className='absolute inset-0 bg-white/20' />
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadProgressBar;
