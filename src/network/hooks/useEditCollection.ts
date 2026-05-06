import { useMutation, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@constants/query';
import { apiEditCollection } from '@network/apiCalls';
import type { RequestEditCollection } from '@ts/api';

const useEditCollection = (collectionId: string) => {
  const queryClient = useQueryClient();

  const onSettled = () => {
    queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.collectionsList,
      exact: true,
      refetchType: 'all',
    });
    queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.getCollection(collectionId),
      exact: true,
      refetchType: 'all',
    });
  };

  return useMutation({
    mutationFn: (body: RequestEditCollection) =>
      apiEditCollection(collectionId, body),
    onSettled,
  });
};

export default useEditCollection;