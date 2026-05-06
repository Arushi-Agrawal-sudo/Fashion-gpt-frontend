import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiDeleteConversation } from '@network/apiCalls';
import { QUERY_KEYS } from '@constants/query';

const useDeleteConversation = () => {
  const queryClient = useQueryClient();

  const onSuccess = () => {
    return queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.conversationsList,
      refetchType: 'all',
    });
  };

  return useMutation({
    mutationFn: (conversationId: string) =>
      apiDeleteConversation(conversationId),
    onSuccess,
  });
};

export default useDeleteConversation;
