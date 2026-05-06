import { useEffect, useMemo } from 'react';
import {
  useInfiniteQuery,
  type InfiniteData,
  type QueryKey,
} from '@tanstack/react-query';

import { QUERY_KEYS } from '@constants/query';
import { apiListConversations } from '@network/apiCalls';
import { useAppDispatch, useAppSelector } from '@store';
import { messageState, resetNewConversations } from '@store/reducers/messages';
import type { ResponseListConversations } from '@ts/api';
import type { Conversation } from '@ts/Chat';

const useConversationsList = (enabled: boolean = true) => {
  const dispatch = useAppDispatch();
  const { newConversations } = useAppSelector(messageState);

  const { data, isRefetching, isRefetchError, ...rest } = useInfiniteQuery<
    ResponseListConversations,
    Error,
    InfiniteData<ResponseListConversations>,
    QueryKey,
    number
  >({
    queryKey: QUERY_KEYS.conversationsList,
    queryFn: ({ pageParam }) => apiListConversations({ offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: ({ limit, offset, total }) => {
      if (total < offset + limit) return undefined;
      return limit + offset;
    },
    enabled,
    refetchOnMount: true,
    refetchOnReconnect: true,
    refetchOnWindowFocus: false,
    staleTime: 60 * 60 * 1000,
  });

  const conversations: Conversation[] = useMemo(() => {
    const resultsConversations = (data?.pages ?? []).flatMap(
      ({ results }) => results,
    );

    return [...newConversations, ...resultsConversations];
  }, [newConversations, data]);
  const total = useMemo(() => data?.pages?.[0]?.total ?? 0, [data]);

  useEffect(() => {
    if (!isRefetching && !isRefetchError && data) {
      dispatch(resetNewConversations());
    }
  }, [isRefetching, data, isRefetchError]);

  return { ...rest, conversations, total };
};

export default useConversationsList;
