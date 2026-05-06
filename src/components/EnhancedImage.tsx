import {
  memo,
  useCallback,
  useRef,
  useState,
  type MouseEvent,
  type SyntheticEvent,
} from 'react';
import { MdBrokenImage, MdOutlineAddToPhotos } from 'react-icons/md';

import { MODAL_TYPES } from '@constants/modals';
import type { ChatImage } from '@ts/Chat';
import { combineClassnames } from '@utils';

import Modal from './modal';
import MemoisedImage from './MemoisedImage';
import { openAddToCollectionModal } from './modal/AddToCollectionModal';

export interface EnhancedImageProps {
  image: ChatImage;
  showAddToCollectionButton?: boolean;
  src?: string;
  className?: string;
  onLoad?: (e: SyntheticEvent<HTMLImageElement, Event>) => void;
  buttonClassName?: string;
  loadingButtonClassName?: (loading?: boolean) => string;
}

const EnhancedImage = ({
  src,
  image,
  showAddToCollectionButton = true,
  buttonClassName,
  loadingButtonClassName,
  onLoad,
  ...rest
}: EnhancedImageProps) => {
  const ref = useRef<HTMLImageElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const isLocalImage = image.isLocal;

  const handleLoad = useCallback(
    (e: SyntheticEvent<HTMLImageElement, Event>) => {
      setIsLoaded(true);
      if (onLoad) onLoad(e);
    },
    [onLoad],
  );

  const handleError = useCallback(() => {
    setHasError(true);
  }, []);

  const handleClick = useCallback(() => {
    Modal.open({
      openModalType: MODAL_TYPES.IMAGE_MODAL,
      classNames: {
        container:
          'p-2.5 lg:py-5 lg:px-10 items-start lg:items-start justify-start max-h-dvh',
        overlay: 'opacity-80',
      },
      childrenProps: image,
    });
  }, [image]);

  const handleAddToCollection = useCallback(
    (e: MouseEvent) => {
      e.stopPropagation();
      openAddToCollectionModal(image);
    },
    [image],
  );

  if (hasError) {
    return (
      <div
        className={combineClassnames(
          'group relative h-32 w-32 overflow-hidden rounded-lg lg:h-40 lg:w-40 flex items-center justify-center bg-gray-100',
          buttonClassName ?? '',
        )}
      >
        <MdBrokenImage className='h-8 w-8 text-gray-300' />
      </div>
    );
  }

  return (
    <button
      disabled={!isLoaded}
      className={combineClassnames(
        'group relative h-32 w-32 overflow-hidden rounded-lg lg:h-40 lg:w-40',
        buttonClassName ?? '',
        loadingButtonClassName?.(!isLoaded) ??
          (!isLoaded ? 'image-shimmer' : ''),
      )}
      onClick={handleClick}
    >
      <MemoisedImage
        {...rest}
        src={src}
        className={combineClassnames(
          'h-full w-full object-cover transition-opacity duration-300 ease-in-out',
          isLoaded ? 'opacity-100' : 'opacity-0',
        )}
        ref={ref}
        onLoad={handleLoad}
        onError={handleError}
      />
      <div
        className={combineClassnames(
          'absolute right-0 bottom-0 m-1.5 cursor-pointer rounded-lg bg-white/40 p-1 transition-all duration-200 group-hover:opacity-100 hover:bg-white/50 lg:opacity-0',
          isLoaded && !isLocalImage && showAddToCollectionButton
            ? 'flex'
            : 'hidden',
        )}
        onClick={handleAddToCollection}
      >
        <MdOutlineAddToPhotos className='h-4 w-4 text-white lg:h-5 lg:w-5' />
      </div>
    </button>
  );
};

export default memo(EnhancedImage);
