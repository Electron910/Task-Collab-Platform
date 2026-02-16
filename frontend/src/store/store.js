import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import boardSlice from './slices/boardSlice';
import listSlice from './slices/listSlice';
import taskSlice from './slices/taskSlice';
import activitySlice from './slices/activitySlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    boards: boardSlice,
    lists: listSlice,
    tasks: taskSlice,
    activities: activitySlice
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false
    })
});