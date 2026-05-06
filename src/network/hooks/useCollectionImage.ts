import { useQuery } from '@tanstack/react-query';
import type { AxiosError } from 'axios';

import { apiImageCollectionIds } from '@network/apiCalls';
import { QUERY_KEYS } from '@constants/query';

export const useCollectionImage = (imageId: string) => {
  return useQuery<string[], AxiosError>({
    queryKey: QUERY_KEYS.collectionImage(imageId),
    queryFn: () => apiImageCollectionIds(imageId),
    enabled: !!imageId,
  });
};

export default useCollectionImage;
