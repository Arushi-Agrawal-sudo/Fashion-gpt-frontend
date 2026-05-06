import { memo } from 'react';
import { FaUserTie } from 'react-icons/fa6';

import { LABELS } from '@constants/labels';
import { combineClassnames } from '@utils';
import FashionAnalysisLoader from '@components/FashionAnalysisLoader';

const { APP_NAME, YOU } = LABELS;

interface ShimmerBubbleProps {
  user?: boolean;
  className?: string;
}

interface ShimmerMessageHeaderProps {
  user?: boolean;
}

const ShimmerMessageHeader = ({ user: isUser }: ShimmerMessageHeaderProps) => {
  return (
    <div
      className={combineClassnames(
        'flex items-center gap-2',
        isUser ? 'flex-row-reverse' : 'flex-row',
      )}
    >
      <div
        className={combineClassnames(
          'flex h-9 max-h-fit w-9 items-center justify-center rounded-full p-2 sm:h-12 sm:w-12',
          isUser
            ? 'bg-brand-dark text-surface text-base sm:text-xl'
            : 'bg-surface-hover/75 text-brand text-lg sm:text-2xl',
        )}
      >
        {isUser ? <FaUserTie /> : 'F'}
      </div>
      <div
        className={combineClassnames(
          'flex flex-col',
          isUser ? 'items-end' : 'items-start',
        )}
      >
        <p
          className={
            'text-brand text-xs font-semibold tracking-wider uppercase sm:text-sm'
          }
        >
          {isUser ? YOU : APP_NAME}
        </p>
        <div className={'skeleton-shimmer h-3.5 w-10 rounded-full'} />
      </div>
    </div>
  );
};

const ShimmerBubble = ({
  user: isUser,
  className = '',
}: ShimmerBubbleProps) => {
  return (
    <div
      className={combineClassnames(
        'flex w-full animate-[fadeIn_0.3s] flex-col gap-3 pb-4',
        isUser ? 'items-end' : 'items-start pb-4',
      )}
    >
      <ShimmerMessageHeader user={isUser} />
      <div
        className={combineClassnames(
          'flex w-full max-w-[90%] flex-col gap-2 rounded-xl p-4',
          'bg-surface-hover/50',
          className,
        )}
      >
        <FashionAnalysisLoader />
      </div>
    </div>
  );
};

export default memo(ShimmerBubble);
