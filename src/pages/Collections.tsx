import { Activity, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoMdAdd } from 'react-icons/io';

import BoxWithLidIcon from '@assets/svg/BoxWithLidIcon';
import Modal from '@components/modal';
import CollectionCardSkeleton from '@components/skeletons/CollectionCardSkeleton';
import CollectionCard from '@components/CollectionCard';
import { MODAL_TYPES } from '@constants/modals';
import { ROUTES } from '@constants/routes';
import useInfiniteScroll from '@hooks/useInfiniteScroll';
import useCollectionList from '@network/hooks/useCollectionList';
import {
  collectionState,
  setIsViewAllCollectionScreen,
} from '@store/reducers/collections';
import { useAppDispatch, useAppSelector } from '@store';
import SidebarMenuButton from '@components/sidebar/SidebarMenuButton';

const EmptyPlaceholder = () => {
  return (
    <div className='flex flex-1 flex-col items-center justify-center gap-4 pb-5'>
      <BoxWithLidIcon className='text-ink-muted h-20 w-20 lg:h-40 lg:w-40' />
      <div className='flex flex-col items-center justify-center'>
        <p className='text-ink-muted text-2xl font-bold tracking-tight lg:text-4xl'>
          {'No Collections Yet'}
        </p>
        <p className='text-ink-muted text-xss lg:text-sm'>
          {'Start building your first collection now'}
        </p>
      </div>
    </div>
  );
};

const Collections = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const {
    isLoading,
    isSuccess,
    collections,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    leftCollections,
  } = useCollectionList();

  const { lastElementRef } = useInfiniteScroll({
    hasMore: hasNextPage,
    isLoading: isFetchingNextPage,
    onLoadMore: fetchNextPage,
  });

  const { newCollectionLoading } = useAppSelector(collectionState);

  const collectionsList = useMemo(() => {
    if (isLoading) return Array.from({ length: 5 }).map(() => true);

    if (!newCollectionLoading) return collections;

    return [newCollectionLoading, ...collections];
  }, [collections, newCollectionLoading, isLoading]);

  const isEmptyList = isSuccess && !collectionsList.length;
  const numLoadingCollections = leftCollections > 5 ? 5 : leftCollections;

  useEffect(() => {
    refetch();
    dispatch(setIsViewAllCollectionScreen(true));
    return () => {
      dispatch(setIsViewAllCollectionScreen(false));
    };
  }, []);

  return (
    <div className='bg-canvas relative flex h-full flex-1 flex-col pt-2 md:pt-6'>
      <header className='border-b-line gap:3 flex flex-row items-center justify-start border-b pr-3 pb-3 md:gap-5 md:px-6 md:pb-5'>
        <SidebarMenuButton />
        <p className='text-brand flex-1 text-lg font-bold md:text-3xl'>
          {'Your Collections'}
        </p>
        <button
          className='bg-brand flex cursor-pointer flex-row items-center justify-center gap-2 rounded-lg p-1.5 md:px-5 md:py-2.5'
          onClick={() =>
            Modal.open({ openModalType: MODAL_TYPES.CREATE_COLLECTION })
          }
        >
          <IoMdAdd className='text-xl text-white md:text-2xl' />
          <p className='hidden text-white md:flex'>New Collection</p>
        </button>
      </header>
      <main className='scrollbar flex w-full flex-1 flex-col overflow-y-auto'>
        <Activity mode={!isEmptyList ? 'hidden' : 'visible'}>
          <EmptyPlaceholder />
        </Activity>
        <Activity mode={isEmptyList ? 'hidden' : 'visible'}>
          <div className='grid w-full grid-cols-[repeat(auto-fill,minmax(144px,1fr))] place-items-center content-start gap-5 px-4 pt-3 pb-4 sm:grid-cols-[repeat(auto-fill,minmax(192px,1fr))] md:grid-cols-[repeat(auto-fill,minmax(256px,1fr))] md:px-6 md:pt-5 md:pb-6'>
            {collectionsList.map((data, index) => {
              if (typeof data === 'boolean')
                return <CollectionCardSkeleton key={index} />;

              const { collectionId } = data;

              return (
                <CollectionCard
                  key={collectionId}
                  collection={data}
                  onClick={() =>
                    navigate(ROUTES.COLLECTIONS + `/${collectionId}`)
                  }
                />
              );
            })}
            {Array.from({ length: numLoadingCollections }).map((_, index) => {
              return <CollectionCardSkeleton key={index} />;
            })}
            {hasNextPage && <div ref={lastElementRef} />}
          </div>
        </Activity>
      </main>
    </div>
  );
};

export default Collections;
