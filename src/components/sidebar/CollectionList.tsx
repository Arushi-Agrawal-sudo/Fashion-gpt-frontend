import { memo, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Virtuoso } from 'react-virtuoso';
import { HiCollection } from 'react-icons/hi';
import { useSetAtom } from 'jotai';

import { sidebarAtom } from '@atoms/sidebarAtom';
import { LABELS } from '@constants/labels';
import { ROUTES } from '@constants/routes';
import useCollectionList from '@network/hooks/useCollectionList';
import { useAppSelector } from '@store';
import { collectionState } from '@store/reducers/collections';
import {
  clearNewMessages,
  setCurrentConversationId,
} from '@store/reducers/messages';

import CollectionTile from './CollectionTile';
import CollectionTileSkeleton from '../skeletons/CollectionTileSkeleton';

const { NO_COLLECTIONS_FOUND } = LABELS;

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const setSidebar = useSetAtom(sidebarAtom);

  const handleClick = () => {
    dispatch(setCurrentConversationId());
    dispatch(clearNewMessages());
    navigate(ROUTES.COLLECTIONS);
    setSidebar(false);
  };

  return (
    <div className='mb-2 w-full px-2 pt-2'>
      <button
        className='border-line group hover:bg-line flex w-full cursor-pointer flex-row items-center justify-start gap-2 rounded-lg border p-2'
        onClick={handleClick}
      >
        <HiCollection size={18} />
        <p className='text-ink text-sm sm:text-base'>View Collections</p>
      </button>
    </div>
  );
};

const Footer = ({ loading }: { loading: boolean }) => {
  if (!loading) return null;

  return (
    <>
      <CollectionTileSkeleton />
      <CollectionTileSkeleton />
      <CollectionTileSkeleton />
    </>
  );
};

const EmptyPlaceholder = () => {
  return (
    <div className='text-ink-muted flex flex-1 flex-col items-center justify-center py-6'>
      <p className='text-sm'>{NO_COLLECTIONS_FOUND}</p>
    </div>
  );
};

const CollectionList = () => {
  const {
    isLoading,
    collections,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useCollectionList();

  const { newCollectionLoading } = useAppSelector(collectionState);

  const collectionsList = useMemo(() => {
    if (!newCollectionLoading) return collections;

    return [newCollectionLoading, ...collections];
  }, [collections, newCollectionLoading]);

  if (isLoading) {
    return (
      <>
        <CollectionTileSkeleton />
        <CollectionTileSkeleton />
        <CollectionTileSkeleton />
      </>
    );
  }

  return (
    <div className='relative flex h-full w-full flex-1 flex-col'>
      <Virtuoso
        className='scrollbar relative flex h-full w-full flex-1 flex-col overflow-y-auto'
        data={collectionsList}
        totalCount={collections.length}
        itemContent={(_, data) => {
          if (typeof data === 'boolean') return <CollectionTileSkeleton />;

          const { collectionId, name, imageCount } = data;

          return (
            <CollectionTile
              key={collectionId}
              collectionId={collectionId}
              name={name}
              numberOfImages={imageCount}
            />
          );
        }}
        components={{
          Header,
          EmptyPlaceholder,
          Footer: () => <Footer loading={hasNextPage && isFetchingNextPage} />,
          List: (props) => (
            <div
              {...props}
              className='p-2'
            />
          ),
        }}
        endReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
      />
    </div>
  );
};

export default memo(CollectionList);
