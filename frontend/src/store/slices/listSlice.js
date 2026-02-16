import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import listApi from '../../api/listApi';

export const createList = createAsyncThunk(
  'lists/createList',
  async (data, { rejectWithValue }) => {
    try {
      const response = await listApi.createList(data);
      return response.data.data.list;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create list');
    }
  }
);

export const updateList = createAsyncThunk(
  'lists/updateList',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await listApi.updateList(id, data);
      return response.data.data.list;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update list');
    }
  }
);

export const deleteList = createAsyncThunk(
  'lists/deleteList',
  async (id, { rejectWithValue }) => {
    try {
      await listApi.deleteList(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete list');
    }
  }
);

const listSlice = createSlice({
  name: 'lists',
  initialState: {
    loading: false,
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(createList.pending, (state) => {
        state.loading = true;
      })
      .addCase(createList.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export default listSlice.reducer;