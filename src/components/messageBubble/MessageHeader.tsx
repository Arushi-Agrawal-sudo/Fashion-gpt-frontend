import { memo, useMemo } from 'react';
import { FaUserTie } from 'react-icons/fa6';

import { LABELS } from '@constants/labels';
import { combineClassnames, convertEpochToHHMM } from '@utils';

const { APP_NAME, YOU } = LABELS;

interface MessageHeaderProps {
  isAssistant: boolean;
  createdAt: number;
}

const MessageHeader = ({ createdAt, isAssistant }: MessageHeaderProps) => {
  const time = useMemo(() => convertEpochToHHMM(createdAt), [createdAt]);
  return (
    <div
      className={combineClassnames(
        'flex items-center gap-2',
        isAssistant ? 'flex-row' : 'flex-row-reverse',
      )}
    >
      <div
        className={combineClassnames(
          'flex h-9 w-9 items-center justify-center rounded-full p-2 sm:h-12 sm:w-12',
          isAssistant
            ? 'bg-surface-hover/75 text-brand text-lg sm:text-2xl'
            : 'bg-brand-dark text-surface text-base sm:text-xl',
        )}
      >
        {isAssistant ? 'F' : <FaUserTie />}
      </div>
      <div
        className={combineClassnames(
          'flex flex-col',
          isAssistant ? 'items-start' : 'items-end',
        )}
      >
        <p
          className={combineClassnames(
            'text-brand text-xs font-semibold tracking-wider uppercase sm:text-sm',
          )}
        >
          {isAssistant ? APP_NAME : YOU}
        </p>
        <p
          className={
            'text-[8px] font-medium tracking-wider text-gray-500 uppercase sm:text-[10px]'
          }
        >
          {time}
        </p>
      </div>
    </div>
  );
};

export default memo(MessageHeader);
