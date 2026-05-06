import { useMutation, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@constants/query';
import { apiManageImageInCollection } from '@network/apiCalls';
import type { RequestManageCollectionImage } from '@ts/api';

const useManageCollectionImage = () => {
  const queryClient = useQueryClient();

  return useMutation<string, Error, RequestManageCollectionImage>({
    mutationFn: (data) => apiManageImageInCollection(data),
    onSuccess: (_, { collectionIdsToAdd, collectionIdsToRemove }) => {
      const collectionIds = new Set([
        ...collectionIdsToAdd,
        ...collectionIdsToRemove,
      ]);

      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.collectionsList });

      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => {
          const collectionId = queryKey[1] as string;
          if (
            queryKey[0] === QUERY_KEYS.getCollection(collectionId)[0] ||
            queryKey[0] === QUERY_KEYS.collectionImage(collectionId)[0]
          ) {
            return collectionIds.has(collectionId);
          }
          return false;
        },
      });
    },
  });
};

export default useManageCollectionImage;
