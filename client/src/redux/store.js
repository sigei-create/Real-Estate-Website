
import { combineReducers, configureStore } from '@reduxjs/toolkit';

import userReducer from './user/userSlice.js';

import {
  persistReducer,
  persistStore,
} from 'redux-persist';

// Browser localStorage adapter
const storage = {
  getItem: (key) => {
    return Promise.resolve(window.localStorage.getItem(key));
  },

  setItem: (key, value) => {
    window.localStorage.setItem(key, value);
    return Promise.resolve();
  },

  removeItem: (key) => {
    window.localStorage.removeItem(key);
    return Promise.resolve();
  },
};

// Combine all reducers
const rootReducer = combineReducers({
  user: userReducer,
});

// Redux Persist configuration
const persistConfig = {
  key: 'root',
  storage,
  version: 1,
};

// Create persisted reducer
const persistedReducer = persistReducer(
  persistConfig,
  rootReducer
);

// Configure Redux store
export const store = configureStore({
  reducer: persistedReducer,

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

// Create persistor
export const persistor = persistStore(store);
