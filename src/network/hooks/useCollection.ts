import type { AxiosError } from 'axios';
import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from '@constants/query';
import { apiGetCollection } from '@network/apiCalls';
import type { Collection } from '@ts/Chat';

const useCollection = (collectionId: string) => {
  return useQuery<Collection, AxiosError>({
    queryKey: QUERY_KEYS.getCollection(collectionId!),
    queryFn: () => apiGetCollection(collectionId),
    enabled: !!collectionId,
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

export default useCollection;
