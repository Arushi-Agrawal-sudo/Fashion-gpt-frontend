import type { AxiosError } from 'axios';
import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from '@constants/query';
import { apiGetConversation } from '@network/apiCalls';
import type { Conversation } from '@ts/Chat';

const useConversation = (conversationId: string) => {
  return useQuery<Conversation, AxiosError>({
    queryKey: QUERY_KEYS.getConversation(conversationId!),
    queryFn: () => apiGetConversation(conversationId),
    enabled: !!conversationId,
    retry: (_, error) => {
      const { status } = error as AxiosError;
      switch (status) {
        case 404:
          return false;
        default:
          return true;
      }
    },
    refetchOnMount: true,
    refetchOnReconnect: true,
    refetchOnWindowFocus: false,
  });
};

export default useConversation;
