import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BsImage } from 'react-icons/bs';
import { HiDotsVertical } from 'react-icons/hi';
import { MdOutlineDelete, MdOutlineEdit, MdOpenInNew } from 'react-icons/md';
import { IoShareSocialOutline } from 'react-icons/io5';

import Modal from '@components/modal';
import { MODAL_TYPES } from '@constants/modals';
import useSasImage from '@network/hooks/useSasImage';
import { useAuth } from '@context/AuthContext';
import type { Collection } from '@ts/Chat';
import { combineClassnames } from '@utils';

import MemoisedImage from './MemoisedImage';

interface CollectionCardProps {
  collection: Collection;
  children?: ReactNode;
  className?: string;
  onClick?: () => void;
}

const CollectionCard = ({
  collection,
  children,
  className,
  onClick,
}: CollectionCardProps) => {
  const { coverImage, name, imageCount, isShared, userId, sharedWith } = collection;
  const { image: sasImage } = useSasImage(coverImage);
  const { user } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isOwner = user?.userId === userId;
  const sharedWithList: string[] = sharedWith ?? [];
  const roleLabel = !isOwner && collection.sharedPermissions?.[user?.userId ?? ''] === 'edit' ? ' · Editor' : '';


  // Close menu when clicking anywhere outside the menu container
  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const handleMenuToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpen((prev) => !prev);
  };

  const handleOpen = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpen(false);
    onClick?.();
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpen(false);
    Modal.open({
      openModalType: MODAL_TYPES.EDIT_COLLECTION,
      childrenProps: { collection },
    });
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpen(false);
    Modal.open({
      openModalType: MODAL_TYPES.SHARE_COLLECTION,
      childrenProps: { collection },
    });
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpen(false);
    Modal.open({
      openModalType: MODAL_TYPES.DELETE_COLLECTION,
      childrenProps: { collectionId: collection.collectionId },
      classNames: { container: 'p-0 w-full sm:items-center' },
    });
  };

  return (
    <div
      className={combineClassnames(
        'group relative aspect-square w-full cursor-pointer overflow-hidden rounded-xl transition-all duration-200 hover:-translate-y-1.5 hover:shadow-xl',
        className,
        !coverImage ? 'bg-gray-200' : 'bg-transparent',
      )}
      onClick={onClick}
    >
      {/* Cover image */}
      <div className='absolute inset-0 flex items-center justify-center'>
        {coverImage ? (
          <MemoisedImage
            src={sasImage?.originalUrl}
            className='h-full w-full object-cover'
          />
        ) : (
          <BsImage size={100} className='-rotate-6 text-gray-400' />
        )}
      </div>

      {/* Shared badge */}
      {isShared && (
        <div className='absolute top-2 left-2 z-10 flex items-center gap-1 rounded-full bg-purple-600/80 px-2 py-0.5 text-xs font-semibold text-white backdrop-blur-sm'>
          <IoShareSocialOutline className='text-xs' />
          {isOwner
            ? `Shared with ${sharedWithList.length}`
            : `By ${userId}${roleLabel}`}
        </div>
      )}

      {/* Gradient overlay + name/count */}
      <div className='relative flex h-full w-full flex-1 flex-col items-start justify-end bg-black/5 bg-linear-to-b from-black/10 from-50% to-black/70 to-100% p-3 md:p-4'>
        {children}
        <p className='relative text-base font-semibold text-white md:text-2xl'>
          {name}
        </p>
        <p className='relative text-xs text-gray-300 md:text-base'>
          {imageCount} images
        </p>
      </div>

      {/* Three-dot menu — always visible on mobile, fades in on hover for desktop */}
      <div
        ref={menuRef}
        className='absolute top-2 right-2 z-20'
      >
        <button
          onClick={handleMenuToggle}
          className={combineClassnames(
            'flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-all duration-150 hover:bg-black/60 active:scale-95',
            'opacity-100 md:opacity-0 md:group-hover:opacity-100',
          )}
          aria-label='Collection options'
        >
          <HiDotsVertical className='text-base' />
        </button>

        {/* Dropdown */}
        {menuOpen && (
          <div className='animate-in fade-in zoom-in-95 absolute top-9 right-0 z-30 min-w-[160px] origin-top-right overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-black/8 duration-100'>
            <button
              onClick={handleOpen}
              className='flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-gray-700 transition-colors hover:bg-gray-50'
            >
              <MdOpenInNew className='text-base text-gray-400' />
              Open
            </button>
            {isOwner && (
              <>
                <button
                  onClick={handleEdit}
                  className='flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-gray-700 transition-colors hover:bg-gray-50'
                >
                  <MdOutlineEdit className='text-base text-gray-400' />
                  Edit
                </button>
                <button
                  onClick={handleShare}
                  className='flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-gray-700 transition-colors hover:bg-gray-50'
                >
                  <IoShareSocialOutline className='text-base text-purple-500' />
                  Manage sharing
                </button>
                <div className='mx-3 h-px bg-gray-100' />
                <button
                  onClick={handleDelete}
                  className='flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-red-500 transition-colors hover:bg-red-50'
                >
                  <MdOutlineDelete className='text-base' />
                  Delete
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CollectionCard;