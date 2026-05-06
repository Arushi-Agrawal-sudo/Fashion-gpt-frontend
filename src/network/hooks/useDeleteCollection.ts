import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiDeleteCollection } from '@network/apiCalls';
import { QUERY_KEYS } from '@constants/query';

const useDeleteCollection = () => {
  const queryClient = useQueryClient();

  const onSuccess = () => {
    return queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.collectionsList,
      refetchType: 'all',
    });
  };

  return useMutation({
    mutationFn: (collectionId: string) => apiDeleteCollection(collectionId),
    onSuccess,
  });
};

export default useDeleteCollection;
