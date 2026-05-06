import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { Collection } from '@ts/Chat';

interface CollectionState {
  newCollections: Collection[];
  newCollectionLoading?: boolean;
  isVewAllCollectionScreen?: boolean;
  currentCollectionId?: string;
}

const initialState: CollectionState = {
  newCollections: [],
};

const collectionSlice = createSlice({
  name: 'collection',
  initialState,
  reducers: {
    setCurrentCollectionId: (
      state,
      { payload }: PayloadAction<string | undefined>,
    ) => {
      state.currentCollectionId = payload;
    },
    setNewCollectionLoading: (state, { payload }: PayloadAction<boolean>) => {
      state.newCollectionLoading = payload;
    },
    setAddNewCollection: (state, { payload }: PayloadAction<Collection>) => {
      state.newCollections = [payload, ...state.newCollections];
    },
    resetNewCollections: (state) => {
      state.newCollections = [];
    },
    setIsViewAllCollectionScreen: (
      state,
      { payload }: PayloadAction<boolean>,
    ) => {
      state.isVewAllCollectionScreen = payload;
    },
  },
});

export const {
  setCurrentCollectionId,
  setAddNewCollection,
  setNewCollectionLoading,
  resetNewCollections,
  setIsViewAllCollectionScreen,
} = collectionSlice.actions;

export const collectionState = (state: { collections: CollectionState }) =>
  state.collections;

export default collectionSlice.reducer;
