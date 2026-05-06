import { useEffect, useMemo } from 'react';
import {
  useInfiniteQuery,
  type InfiniteData,
  type QueryKey,
} from '@tanstack/react-query';

import { QUERY_KEYS } from '@constants/query';
import { apiListCollections } from '@network/apiCalls';
import type { ResponseListCollections } from '@ts/api';
import { useAppDispatch, useAppSelector } from '@store';
import {
  collectionState,
  resetNewCollections,
} from '@store/reducers/collections';
import type { Collection } from '@ts/Chat';

const useCollectionList = (enabled: boolean = true) => {
  const dispatch = useAppDispatch();
  const { newCollections } = useAppSelector(collectionState);

  const { data, isRefetching, isRefetchError, ...rest } = useInfiniteQuery<
    ResponseListCollections,
    Error,
    InfiniteData<ResponseListCollections>,
    QueryKey,
    number
  >({
    queryKey: QUERY_KEYS.collectionsList,
    queryFn: ({ pageParam }) => apiListCollections({ offset: pageParam }),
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

  const collections: Collection[] = useMemo(() => {
    const resultsCollections = (data?.pages ?? []).flatMap(
      ({ results }) => results,
    );

    return [...newCollections, ...resultsCollections];
  }, [data, newCollections]);
  const total = useMemo(() => data?.pages?.[0]?.total ?? 0, [data]);
  const leftCollections = useMemo(
    () => total - collections.length,
    [collections, total],
  );

  useEffect(() => {
    if (!isRefetching && !isRefetchError && data) {
      dispatch(resetNewCollections());
    }
  }, [isRefetching, data, isRefetchError]);

  return { ...rest, collections, total, leftCollections };
};

export default useCollectionList;
