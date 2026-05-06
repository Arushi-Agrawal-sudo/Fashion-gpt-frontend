import { useRef, useState, type FC, type MouseEvent } from 'react';
import {
  MdOutlineAddToPhotos,
  MdOutlineKeyboardBackspace,
} from 'react-icons/md';
import { FaImage } from 'react-icons/fa6';

import MemoisedImage from '@components/MemoisedImage';
import { useAppSelector } from '@store';
import { modalManager } from '@store/reducers/modals';
import type { ChatImage } from '@ts/Chat';
import { combineClassnames } from '@utils';

import Modal from '.';
import { openAddToCollectionModal } from './AddToCollectionModal';

const ImageModal: FC<ChatImage> = (image) => {
  const { filename, originalUrl } = image;
  const { modalProps } = useAppSelector(modalManager);

  const ref = useRef<HTMLImageElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const { onClose } = modalProps || {};

  const handleClose = () => {
    onClose?.();
    Modal.close();
  };

  const handleAddToCollection = (e: MouseEvent) => {
    e.stopPropagation();
    openAddToCollectionModal(image);
  };

  return (
    <div
      className='flex max-h-full w-full flex-1 flex-col items-center justify-start gap-5 overflow-hidden'
      onClick={handleClose}
    >
      <div className='flex w-full shrink-0 flex-row items-center justify-between gap-2'>
        <div className='flex min-w-0 flex-1 flex-row items-center justify-start gap-2 overflow-hidden'>
          <MdOutlineKeyboardBackspace
            className='size-6 shrink-0 cursor-pointer text-white'
            role='button'
            onClick={handleClose}
          />
          <FaImage className='ml-1 size-4 shrink-0 text-white' />
          <p className='truncate text-sm font-medium text-white sm:text-xl'>
            {filename}
          </p>
        </div>
        <button
          className='shrink-0 cursor-pointer rounded-full bg-white p-2 text-sm font-semibold text-black sm:px-4'
          onClick={handleAddToCollection}
        >
          <span className='hidden text-sm font-medium whitespace-nowrap text-black sm:flex'>
            Add to collection
          </span>
          <MdOutlineAddToPhotos className='size-4 sm:hidden' />
        </button>
      </div>
      <div
        className={combineClassnames(
          'min-h-0 w-fit flex-1 rounded-xl',
          !isLoaded ? 'image-shimmer' : '',
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <MemoisedImage
          ref={ref}
          src={originalUrl}
          className={combineClassnames(
            'h-full max-h-[90vh] rounded-xl object-contain',
            isLoaded ? 'opacity-100' : 'opacity-0',
          )}
          onLoad={handleLoad}
        />
      </div>
    </div>
  );
};

export default ImageModal;
