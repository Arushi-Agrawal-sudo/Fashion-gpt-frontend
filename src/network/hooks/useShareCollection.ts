// This hook is kept for backward compatibility.
// The ShareCollectionModal now calls apiShareCollection directly.
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@constants/query';
import { apiShareCollection } from '@network/apiCalls';
import type { RequestShareCollection } from '@ts/api';

const useShareCollection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      collectionId,
      body,
    }: {
      collectionId: string;
      body: RequestShareCollection;
    }) => apiShareCollection(collectionId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.collectionsList });
    },
  });
};

export default useShareCollection;