import { memo } from 'react';
import { AiOutlineDelete } from 'react-icons/ai';
import { IoMdArrowBack } from 'react-icons/io';
import { useNavigate } from 'react-router-dom';

import Modal from '@components/modal';
import { MODAL_TYPES } from '@constants/modals';
import { ROUTES } from '@constants/routes';
import type { Collection } from '@ts/Chat';
import { combineClassnames } from '@utils';

import CollectionCoverImage from './CollectionCoverImage';

interface CollectionDetailsHeaderProps {
  isLoading: boolean;
  collection?: Collection;
}

const CollectionDetailsHeader = ({
  isLoading,
  collection,
}: CollectionDetailsHeaderProps) => {
  const navigate = useNavigate();
  const { coverImage, imageCount, name, description, collectionId } =
    collection ?? {};

  const handleDeleteCollection = () => {
    if (collectionId) {
      Modal.open({
        openModalType: MODAL_TYPES.DELETE_COLLECTION,
        childrenProps: { collectionId },
        classNames: {
          container: 'p-0 w-full sm:items-center',
        },
      });
    }
  };

  const handleOpenMoodboardModal = () => {
    if (!collectionId) return;
    Modal.open({
      openModalType: MODAL_TYPES.MOODBOARD_MODAL,
      childrenProps: {
        referenceId: collectionId,
        referenceType: 'COLLECTION',
      },
    });
  };

  const showMoodboardButton = !!imageCount && imageCount > 0;

  return (
    <header className='shadow-brand-black/10 relative flex h-fit w-full flex-col items-center justify-start gap-4 overflow-hidden p-6 shadow-md lg:flex-row lg:items-end lg:gap-8 lg:p-10'>
      {/* Background with blur */}
      <div className='absolute inset-0 z-0'>
        <div className='absolute inset-0 scale-105 transform blur-lg'>
          <CollectionCoverImage
            loading={isLoading}
            coverImage={coverImage}
            buttonClassName={(loading) => (loading ? 'bg-ink' : '')}
          />
        </div>
        <div className='absolute inset-0 bg-black/50 backdrop-blur-xs lg:backdrop-blur-sm' />
      </div>

      {/* Back Button */}
      {/* Mobile: Top Left, detached */}
      {/* Desktop: Top Left, attached */}
      <button
        onClick={() => navigate(ROUTES.COLLECTIONS, { replace: true })}
        className={combineClassnames(
          'absolute top-0 left-0 z-10 flex items-center justify-center text-white backdrop-blur-md transition-all duration-300 active:scale-95',
          'm-4 h-10 w-10 rounded-full bg-white/10 p-0', // Mobile
          'lg:m-0 lg:h-auto lg:w-auto lg:rounded-ee-md lg:rounded-tl-none lg:rounded-tr-none lg:rounded-bl-none lg:bg-white/10 lg:p-2 lg:hover:scale-110 lg:hover:shadow-lg', // Desktop override
        )}
        aria-label='Back to Collections'
      >
        <IoMdArrowBack className='text-xl' />
      </button>

      {/* Mobile Delete Button (Top Right) */}
      <button
        onClick={handleDeleteCollection}
        className='group absolute top-0 right-0 z-10 m-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-all duration-300 active:scale-95 lg:hidden'
        aria-label='Delete Collection'
      >
        <AiOutlineDelete className='text-lg' />
      </button>

      {/* Main Cover Image */}
      <div className='pointer-events-none relative h-36 w-36 shrink-0 overflow-hidden rounded-xl border border-white/20 shadow-2xl xl:h-48 xl:w-48'>
        <CollectionCoverImage
          loading={isLoading}
          coverImage={coverImage}
        />
      </div>

      {/* Content Column */}
      <div className='relative flex h-full min-w-0 flex-1 flex-col justify-between pb-2'>
        {/* Desktop Delete Button Row */}
        <div className='hidden w-full flex-row justify-end lg:flex'>
          <button
            onClick={handleDeleteCollection}
            className='group flex items-center justify-center rounded-full bg-white/10 p-3 text-white backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-red-500/90 hover:shadow-lg active:scale-95'
            aria-label='Delete Collection'
          >
            <AiOutlineDelete className='text-lg xl:text-xl' />
          </button>
        </div>

        {/* Text Details */}
        <div className='flex w-full max-w-full flex-col items-center gap-2 lg:items-start'>
          <span className='text-brand lg:text-xss text-[9px] font-bold tracking-widest uppercase xl:text-xs'>
            {imageCount} {imageCount === 1 ? 'Image' : 'Images'}
          </span>

          <div className='flex w-full flex-row items-end justify-between gap-6'>
            <div className='flex flex-1 flex-col gap-2'>
              <p className='font-playfair text-center text-2xl font-bold tracking-wide text-white shadow-black/50 drop-shadow-lg lg:text-left lg:text-3xl xl:text-5xl'>
                {name}
              </p>
              <p className='line-clamp-2 max-w-2xl text-center text-xs leading-relaxed font-light text-white/90 lg:text-left lg:text-lg'>
                {description}
              </p>
            </div>

            {/* Moodboard Button (Desktop Only) */}
            <button
              onClick={handleOpenMoodboardModal}
              className={combineClassnames(
                'group hover:shadow-brand/30 from-brand to-brand-dark relative mb-1 shrink-0 overflow-hidden rounded-full bg-linear-to-r px-8 py-3 text-sm font-semibold text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5',
                showMoodboardButton ? 'hidden lg:flex' : 'hidden',
              )}
            >
              <div className='absolute inset-0 z-0 translate-y-full bg-white/20 transition-transform duration-300 group-hover:translate-y-0' />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default memo(CollectionDetailsHeader);
