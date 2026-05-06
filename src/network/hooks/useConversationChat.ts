import { useMutation, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@constants/query';
import { apiChatConversation } from '@network/apiCalls';
import { useAppDispatch, useAppSelector } from '@store';
import {
  messageState,
  setAddNewConversation,
  setAddNewMessage,
  setCurrentConversationId,
  setNewConversationLoading,
  setNewMessageLoading,
  setRemoveLastMessage,
} from '@store/reducers/messages';
import type { RequestChatConversation, ResponseChat } from '@ts/api';
import { MessageRole, MessageType } from '@ts/Chat';

type MutationVariables = RequestChatConversation;

const useConversationChat = () => {
  const { currentConversationId } = useAppSelector(messageState);
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  const onSuccess = (
    { user, assistant, newConversation }: ResponseChat,
    { conversationId }: MutationVariables,
  ) => {
    if (newConversation) dispatch(setAddNewConversation(newConversation));
    dispatch(setNewConversationLoading(false));

    if (
      !currentConversationId ||
      currentConversationId === user.conversationId
    ) {
      dispatch(setCurrentConversationId(user.conversationId));
      dispatch(setRemoveLastMessage());
      dispatch(setAddNewMessage([user, assistant]));
      dispatch(setNewMessageLoading(false));
    }

    queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.conversationsList,
      exact: true,
      refetchType: 'none',
    });

    if (conversationId) {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.getConversationMessages(conversationId),
        exact: true,
        refetchType: 'none',
      });
    }
  };

  const onError = (error: any, variables: MutationVariables) => {
    dispatch(setNewConversationLoading(false));
    dispatch(setNewMessageLoading(false));

    const isNetworkError = error.code === 'ERR_NETWORK' || !navigator.onLine;

    dispatch(
      setAddNewMessage([
        {
          message: isNetworkError ? 'Network Error' : 'Something went wrong',
          isNetworkError,
          retryPayload: variables,
          createdAt: Date.now(),
          role: MessageRole.ASSISTANT,
          code: error.code,
          messageId: `error-${Date.now()}`,
          type: MessageType.ERROR,
        },
      ]),
    );
  };

  return useMutation({
    mutationFn: (body: MutationVariables) => apiChatConversation(body),
    onSuccess,
    onError,
  });
};

export default useConversationChat;
