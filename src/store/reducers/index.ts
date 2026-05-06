import { combineReducers } from '@reduxjs/toolkit';

import collectionsReducer from './collections';
import messagesReducer from './messages';
import modalReducer from './modals';
import bulkUploadReducer from './bulkUpload';

const rootReducer = combineReducers({
  collections: collectionsReducer,
  messages: messagesReducer,
  modal: modalReducer,
  bulkUpload: bulkUploadReducer,
});

export default rootReducer;
