import React from 'react';
import type { PreviewImage } from '@ts/BulkUpload';
import {
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiAlertCircle,
  FiCopy,
  FiTrash2,
} from 'react-icons/fi';

interface PreviewGridProps {
  images: PreviewImage[];
  onRemoveImage?: (id: string) => void;
}

const getStatusIcon = (status: import('@ts/BulkUpload').ImageStatus) => {
  switch (status) {
    case 'success':
      return <FiCheckCircle className='text-green-500' />;
    case 'error':
      return <FiXCircle className='text-red-500' />;
    case 'uploading':
    case 'pending':
      return <FiClock className='text-blue-500' />;
    case 'duplicate':
      return <FiCopy className='text-orange-500' />;
    default:
      return <FiAlertCircle className='text-gray-500' />;
  }
};

const PreviewGrid: React.FC<PreviewGridProps> = ({ images, onRemoveImage }) => {
  if (images.length === 0) return null;

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex items-center justify-between'>
        <h3 className='text-ink text-lg font-bold'>Upload Preview</h3>
        <span className='text-ink-muted text-sm font-medium'>
          {images.length} Image{images.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* 
        In a production environment with hundreds of images, 
        this grid should be virtualized using 'react-window' or a similar library. 
      */}
      <div className='scrollbar border-line bg-surface max-h-96 w-full overflow-y-auto rounded-xl border p-4'>
        <div className='grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-4'>
          {images.map((image) => (
            <div
              key={image.id}
              className='group border-line bg-canvas relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-lg border'
            >
              {image.previewUrl ? (
                <img
                  src={image.previewUrl}
                  alt={image.name}
                  className='h-full w-full rounded-xl object-cover p-1'
                />
              ) : (
                <div className='bg-line/20 h-full w-full' />
              )}

              <div className='absolute inset-0 bg-black/40 opacity-0 transition-opacity group-hover:opacity-100' />

              <div className='absolute top-2 right-2 rounded-full bg-white p-1 shadow-sm'>
                {getStatusIcon(image.status)}
              </div>

              {onRemoveImage &&
                (image.status === 'pending' || image.status === 'error') && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveImage(image.id);
                    }}
                    className='absolute top-2 left-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-red-500 opacity-0 shadow-sm transition-all group-hover:opacity-100 hover:bg-white'
                    title='Remove image'
                  >
                    <FiTrash2 className='h-4 w-4' />
                  </button>
                )}

              {/* Progress Overlay */}
              {image.status === 'uploading' && (
                <div className='bg-brand absolute bottom-0 left-0 h-1 w-full overflow-hidden'>
                  <div
                    className='h-full bg-green-400 transition-all duration-300'
                    style={{ width: `${image.progress}%` }}
                  />
                </div>
              )}

              {/* Filename Overlay on Hover */}
              <div className='absolute right-0 bottom-0 left-0 truncate bg-linear-to-t from-black/80 p-2 text-center text-xs text-white opacity-0 transition-opacity group-hover:opacity-100'>
                {image.name}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PreviewGrid;
