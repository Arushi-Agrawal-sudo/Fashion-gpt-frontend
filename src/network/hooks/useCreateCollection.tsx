import { useMutation, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@constants/query';
import { apiCreateCollection } from '@network/apiCalls';
import { useAppDispatch } from '@store';
import {
  setAddNewCollection,
  setNewCollectionLoading,
} from '@store/reducers/collections';
import type { RequestCreateCollection } from '@ts/api';
import type { Collection } from '@ts/Chat';

const useCreateCollection = () => {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  const onMutate = (_: RequestCreateCollection) => {
    dispatch(setNewCollectionLoading(true));
  };

  const onSuccess = (collection: Collection) => {
    dispatch(setAddNewCollection(collection));
  };

  const onSettled = () => {
    dispatch(setNewCollectionLoading(false));
    queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.collectionsList,
      exact: true,
      refetchType: 'none',
    });
  };

  return useMutation({
    mutationFn: (body: RequestCreateCollection) => apiCreateCollection(body),
    onMutate,
    onSuccess,
    onSettled,
  });
};

export default useCreateCollection;
