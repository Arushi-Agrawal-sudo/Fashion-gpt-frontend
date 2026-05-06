import React, { useCallback } from 'react';
import { FiUploadCloud } from 'react-icons/fi';

interface DropzoneProps {
  onFilesAdded: (files: File[]) => void;
  disabled?: boolean;
}

const Dropzone: React.FC<DropzoneProps> = ({
  onFilesAdded,
  disabled = false,
}) => {
  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (disabled) return;

      const droppedFiles = Array.from(e.dataTransfer.files).filter((file) =>
        file.type.startsWith('image/'),
      );
      if (droppedFiles.length > 0) {
        onFilesAdded(droppedFiles);
      }
    },
    [onFilesAdded, disabled],
  );

  const onFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (disabled) return;

      if (e.target.files) {
        const selectedFiles = Array.from(e.target.files).filter((file) =>
          file.type.startsWith('image/'),
        );
        if (selectedFiles.length > 0) {
          onFilesAdded(selectedFiles);
        }
      }
    },
    [onFilesAdded, disabled],
  );

  return (
    <div
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={`group border-line/60 bg-surface/50 hover:border-brand/40 hover:bg-line/20 relative flex w-full flex-col items-center justify-center rounded-4xl border-2 border-dashed p-12 transition-all duration-300 ease-in-out ${
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
      }`}
    >
      <input
        type='file'
        multiple
        accept='image/*'
        className='absolute inset-0 z-50 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed'
        onChange={onFileInputChange}
        disabled={disabled}
        title='Drop images here'
      />

      <div className='bg-brand/5 group-hover:bg-brand/10 mb-6 flex h-20 w-20 items-center justify-center rounded-full transition-all duration-300 group-hover:scale-110'>
        <FiUploadCloud className='text-brand h-10 w-10' />
      </div>
      <p className='text-ink text-center text-xl font-medium tracking-tight'>
        Drag and drop your image files
      </p>
      <p className='text-ink-muted mt-2 text-center text-sm'>
        or{' '}
        <span className='text-brand font-medium group-hover:underline'>
          browse
        </span>{' '}
        to choose (Max 250 images/job)
      </p>
    </div>
  );
};

export default Dropzone;
