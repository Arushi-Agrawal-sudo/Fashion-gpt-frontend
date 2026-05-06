import { useMutation, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@constants/query';
import { apiCreateConversation } from '@network/apiCalls';
import type { RequestCreateConversation } from '@ts/api';
import type { Conversation } from '@ts/Chat';

const useCreateConversation = () => {
  const queryClient = useQueryClient();

  const insertNewChatInConversationList = (newChat: Conversation) => {
    queryClient.setQueryData(
      QUERY_KEYS.conversationsList,
      (oldData: Conversation[]) => {
        return [newChat, ...oldData];
      },
    );
  };

  return useMutation({
    mutationKey: QUERY_KEYS.createConversation,
    mutationFn: ({
      title,
      designerId = 'demo-designer',
    }: RequestCreateConversation) =>
      apiCreateConversation({ title, designerId }),
    onSuccess: insertNewChatInConversationList,
  });
};

export default useCreateConversation;
