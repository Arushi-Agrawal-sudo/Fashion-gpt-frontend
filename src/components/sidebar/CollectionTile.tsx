import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useSetAtom } from 'jotai';

import FolderIcon from '@assets/svg/FolderIcon';
import { sidebarAtom } from '@atoms/sidebarAtom';
import { useAppSelector } from '@store';
import {
  collectionState,
  setCurrentCollectionId,
} from '@store/reducers/collections';
import {
  setCurrentConversationId,
  clearNewMessages,
} from '@store/reducers/messages';
import { combineClassnames } from '@utils';

interface CollectionTileProps {
  collectionId: string;
  name: string;
  numberOfImages: number;
  style?: React.CSSProperties;
}

const CollectionTile = ({
  style,
  name,
  collectionId,
  numberOfImages,
}: CollectionTileProps) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const setSidebar = useSetAtom(sidebarAtom);
  const { currentCollectionId } = useAppSelector(collectionState);

  const isActive = currentCollectionId === collectionId;

  const handleClick = () => {
    dispatch(setCurrentConversationId());
    dispatch(clearNewMessages());
    dispatch(setCurrentCollectionId(collectionId));
    navigate(`/collections/${collectionId}`);
    setSidebar(false);
  };

  return (
    <button
      onClick={handleClick}
      className={combineClassnames(
        'hover:bg-surface-hover relative mb-1 flex w-full cursor-pointer flex-row items-center justify-start gap-2 overflow-hidden rounded-md px-3 py-1.5 transition-colors duration-200',
        isActive ? 'bg-brand-dark/30 pointer-events-none' : 'bg-transparent',
      )}
      style={style}
    >
      <FolderIcon
        open={isActive}
        className={'h-5 w-5'}
      />
      <p className={'text-ink flex-1 truncate text-left text-sm sm:text-base'}>
        {name}
      </p>
      <p className='bg- text-ink bg-sidebar aspect-square w-5 rounded-full text-center text-xs sm:text-sm'>
        {numberOfImages}
      </p>
    </button>
  );
};

export default memo(CollectionTile);
