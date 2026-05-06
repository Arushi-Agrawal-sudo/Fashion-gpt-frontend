import { memo } from 'react';

import { combineClassnames } from '@utils';

interface ChatCardSkeletonProps {
  style?: React.CSSProperties;
}

const ChatCardSkeleton = ({ style }: ChatCardSkeletonProps) => {
  return (
    <div
      className={combineClassnames(
        'pointer-events-none relative mb-1 flex w-auto flex-col items-start rounded-md bg-transparent p-3',
      )}
      style={style}
    >
      <div className='skeleton-shimmer-dark mb-1 h-5 w-5/6 rounded' />
      <div className='flex gap-2'>
        <div className='skeleton-shimmer-dark h-3 w-12 rounded' />
        <div className='skeleton-shimmer-dark h-3 w-12 rounded' />
      </div>
    </div>
  );
};

export default memo(ChatCardSkeleton);
