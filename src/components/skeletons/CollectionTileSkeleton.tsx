import { memo } from 'react';

import { combineClassnames } from '@utils';

interface ChatCardSkeletonProps {
  style?: React.CSSProperties;
}

const CollectionTileSkeleton = ({ style }: ChatCardSkeletonProps) => {
  return (
    <div
      className={combineClassnames(
        'pointer-events-none relative mb-1 flex w-auto flex-row items-start gap-2 rounded-md bg-transparent px-3 py-1',
      )}
      style={style}
    >
      <div className='skeleton-shimmer-dark h-5 w-1/12 rounded' />
      <div className='skeleton-shimmer-dark h-5 w-5/6 rounded' />
    </div>
  );
};

export default memo(CollectionTileSkeleton);
