import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import activityApi from '../../api/activityApi';

export const fetchActivities = createAsyncThunk(
  'activities/fetchActivities',
  async ({ boardId, params }, { rejectWithValue }) => {
    try {
      const response = await activityApi.getActivities(boardId, params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch activities');
    }
  }
);

const activitySlice = createSlice({
  name: 'activities',
  initialState: {
    activities: [],
    pagination: null,
    loading: false,
    error: null
  },
  reducers: {
    addActivity: (state, action) => {
      state.activities.unshift(action.payload);
    },
    clearActivities: (state) => {
      state.activities = [];
      state.pagination = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchActivities.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchActivities.fulfilled, (state, action) => {
        state.loading = false;
        state.activities = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchActivities.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { addActivity, clearActivities } = activitySlice.actions;
export default activitySlice.reducer;