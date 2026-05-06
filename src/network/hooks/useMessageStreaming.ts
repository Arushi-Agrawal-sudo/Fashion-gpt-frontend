import { useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@constants/query';
import { streamChatConversation } from '@network/streamingCalls';
import { useAppDispatch, useAppSelector } from '@store';
import {
  appendMessageText,
  messageState,
  setAddNewConversation,
  setAddNewMessage,
  setCurrentConversationId,
  setNewConversationLoading,
  setNewMessageLoading,
  setRemoveOptimisticMessages,
  setStatusText,
} from '@store/reducers/messages';
import type { RequestChatConversation } from '@ts/api';
import { StreamingTypeEnum, type StreamingModel } from '@ts/stream';
import { MessageType } from '@ts/Chat';

const useMessageStreaming = () => {
  const dispatch = useAppDispatch();
  const { currentConversationId } = useAppSelector(messageState);
  const queryClient = useQueryClient();

  // Keep a ref that always holds the latest currentConversationId.
  //
  // WHY THIS FIX IS NEEDED:
  // handleChunk is passed as a callback to streamChatConversation and is
  // called asynchronously as SSE chunks arrive. By the time the MESSAGES
  // chunk arrives, the component may have re-rendered (e.g. after the
  // CONVERSATION chunk set a new conversationId in Redux), but the closure
  // still captures the OLD value of currentConversationId from when the
  // hook first rendered.
  //
  // With a stale undefined/old conversationId, the guard:
  //   if (!currentConversationId || currentConversationId === data.user.conversationId)
  // evaluates incorrectly — setRemoveOptimisticMessages() never fires, so
  // the optimistic user message stays in the list. Then setAddNewMessage
  // adds the real user message on top → the query appears TWICE in the UI.
  //
  // Using a ref solves this: refs are mutable and always reflect the latest
  // value without causing re-renders or closure staleness.
  const currentConversationIdRef = useRef(currentConversationId);
  currentConversationIdRef.current = currentConversationId;

  const handleChunk = ({ type, data }: StreamingModel) => {
    switch (type) {
      case StreamingTypeEnum.STATUS:
        dispatch(setStatusText(data));
        break;

      case StreamingTypeEnum.MESSAGES: {
        // Use the ref — always the latest value, never stale.
        const latestConversationId = currentConversationIdRef.current;

        if (
          !latestConversationId ||
          latestConversationId === data.user.conversationId
        ) {
          // Remove the optimistic user message before adding the real one.
          // This prevents the query from appearing twice in the UI.
          dispatch(setRemoveOptimisticMessages());
          dispatch(
            setAddNewMessage([
              { ...data.user, type: MessageType.RESPONSE },
              { ...data.assistant, type: MessageType.RESPONSE },
            ]),
          );
          dispatch(setNewMessageLoading(false));
        }
        break;
      }

      case StreamingTypeEnum.CONVERSATION: {
        const isAlreadyCurrent =
          currentConversationIdRef.current === data.conversationId;
        // Always upsert the conversation so the sidebar title updates.
        dispatch(setAddNewConversation(data));
        if (!isAlreadyCurrent) {
          // Truly new conversation — update active ID and clear loading state.
          dispatch(setCurrentConversationId(data.conversationId));
          dispatch(setNewConversationLoading(false));
        }
        break;
      }

      case StreamingTypeEnum.MESSAGE_CONTENT:
        dispatch(appendMessageText(data));
        break;

      default:
        break;
    }
  };

  const handleComplete = () => {
    queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.conversationsList,
      exact: true,
      refetchType: 'none',
    });

    if (currentConversationIdRef.current) {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.getConversationMessages(
          currentConversationIdRef.current,
        ),
        exact: true,
        refetchType: 'none',
      });
    }
  };

  const handleError = (error: any) => {
    console.error(error);
  };

  const handleStream = async (request: RequestChatConversation) => {
    return await streamChatConversation(request, {
      onChunk: handleChunk,
      onComplete: handleComplete,
      onError: handleError,
    });
  };

  return { handleStream };
};

export default useMessageStreaming;