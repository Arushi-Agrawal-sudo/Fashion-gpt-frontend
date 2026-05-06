import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSetAtom } from 'jotai';

import { sidebarAtom } from '@atoms/sidebarAtom';
import { LABELS } from '@constants/labels';
import { useAppDispatch, useAppSelector } from '@store';
import { clearNewMessages, messageState } from '@store/reducers/messages';
import { combineClassnames } from '@utils';

const { MESSAGES, IMAGES } = LABELS;

interface ChatHistoryCardProps {
  conversationId: string;
  title: string;
  numberOfMessages?: number;
  numberOfImages?: number;
  style?: React.CSSProperties;
}

const ChatHistoryCard = ({
  conversationId,
  style,
  title,
  numberOfMessages,
  numberOfImages,
}: ChatHistoryCardProps) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const setSidebar = useSetAtom(sidebarAtom);
  const { currentConversationId } = useAppSelector(messageState);

  const isActive = currentConversationId === conversationId;

  const handleClick = () => {
    dispatch(clearNewMessages());
    navigate(`/chat/${conversationId}`);
    setSidebar(false);
  };

  return (
    <button
      className={combineClassnames(
        'hover:bg-surface-hover relative mb-1 flex w-full cursor-pointer flex-col items-start overflow-hidden rounded-md px-3 py-1.5 transition-colors duration-200',
        isActive ? 'bg-brand pointer-events-none' : 'bg-transparent',
      )}
      style={style}
      onClick={handleClick}
    >
      <p
        className={combineClassnames(
          'mb-1 w-full truncate text-left text-sm sm:text-base',
          isActive ? 'text-white' : 'text-ink',
        )}
      >
        {title}
      </p>
      <p
        className={combineClassnames(
          'flex gap-2 text-xs lowercase sm:text-sm',
          isActive ? 'text-white' : 'text-ink-muted',
        )}
      >
        {numberOfMessages} {MESSAGES}&nbsp;&nbsp;
        {numberOfImages} {IMAGES}
      </p>
    </button>
  );
};

export default memo(ChatHistoryCard);
