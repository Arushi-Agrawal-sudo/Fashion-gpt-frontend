import { memo } from 'react';
import { MdRefresh } from 'react-icons/md';

import { useAppDispatch } from '@store';
import {
  setNewMessageLoading,
  setRemoveLastMessage,
} from '@store/reducers/messages';
import type { ErrorMessage as ErrorMessageType } from '@ts/Chat';
import useConversationChat from '@network/hooks/useConversationChat';

const ErrorMessage = (props: ErrorMessageType) => {
  const { message, retryPayload } = props;
  const dispatch = useAppDispatch();
  const { mutate: conversationChatMutation } = useConversationChat();

  const handleRetry = () => {
    if (retryPayload) {
      dispatch(setRemoveLastMessage());
      dispatch(setNewMessageLoading(true));
      conversationChatMutation(retryPayload);
    }
  };

  const messageText = message || 'Failed to send.';

  return (
    <div
      className={
        'flex w-fit max-w-[90%] flex-col gap-2 rounded-xl border border-red-200 bg-red-50 p-4'
      }
    >
      <div className='flex items-center gap-2 text-sm font-medium text-red-600'>
        <span>{messageText}</span>
      </div>
      {retryPayload && (
        <button
          onClick={handleRetry}
          className='flex w-fit items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-100'
        >
          <MdRefresh className='text-base' />
          Retry
        </button>
      )}
    </div>
  );
};

export default memo(ErrorMessage);
