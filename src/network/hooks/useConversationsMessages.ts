import type { AxiosError } from 'axios';
import { useQuery } from '@tanstack/react-query';

import { apiGetConversationMessages } from '@network/apiCalls';
import { QUERY_KEYS } from '@constants/query';
import { MessageType, type Message } from '@ts/Chat';

const useConversationMessages = (
  enabled?: boolean,
  conversationId?: string,
) => {
  const { data: messages = [], ...rest } = useQuery({
    enabled: !!conversationId && enabled,
    queryKey: QUERY_KEYS.getConversationMessages(conversationId!),
    queryFn: () => apiGetConversationMessages(conversationId!),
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
    select: (data) => {
      return data.map((message) => ({
        ...message,
        type: MessageType.RESPONSE,
      })) as Message[];
    },
  });

  return { ...rest, messages };
};

export default useConversationMessages;
