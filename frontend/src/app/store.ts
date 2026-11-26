import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/authSlice';
import campaignDataReducer from '../features/campaignDataSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    campaignData: campaignDataReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
