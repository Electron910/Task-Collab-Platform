import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import boardApi from '../../api/boardApi';

export const fetchBoards = createAsyncThunk(
  'boards/fetchBoards',
  async (params, { rejectWithValue }) => {
    try {
      const response = await boardApi.getBoards(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch boards');
    }
  }
);

export const fetchBoardById = createAsyncThunk(
  'boards/fetchBoardById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await boardApi.getBoardById(id);
      return response.data.data.board;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch board');
    }
  }
);

export const createBoard = createAsyncThunk(
  'boards/createBoard',
  async (data, { rejectWithValue }) => {
    try {
      const response = await boardApi.createBoard(data);
      return response.data.data.board;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create board');
    }
  }
);

export const updateBoard = createAsyncThunk(
  'boards/updateBoard',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await boardApi.updateBoard(id, data);
      return response.data.data.board;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update board');
    }
  }
);

export const deleteBoard = createAsyncThunk(
  'boards/deleteBoard',
  async (id, { rejectWithValue }) => {
    try {
      await boardApi.deleteBoard(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete board');
    }
  }
);

export const addBoardMember = createAsyncThunk(
  'boards/addMember',
  async ({ boardId, email, role }, { rejectWithValue }) => {
    try {
      const response = await boardApi.addMember(boardId, { email, role });
      return response.data.data.board;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add member');
    }
  }
);

export const removeBoardMember = createAsyncThunk(
  'boards/removeMember',
  async ({ boardId, memberId }, { rejectWithValue }) => {
    try {
      const response = await boardApi.removeMember(boardId, memberId);
      return response.data.data.board;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to remove member');
    }
  }
);

const boardSlice = createSlice({
  name: 'boards',
  initialState: {
    boards: [],
    currentBoard: null,
    pagination: null,
    loading: false,
    boardLoading: false,
    error: null
  },
  reducers: {
    clearCurrentBoard: (state) => {
      state.currentBoard = null;
    },
    updateBoardRealtime: (state, action) => {
      state.currentBoard = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBoards.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBoards.fulfilled, (state, action) => {
        state.loading = false;
        state.boards = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchBoards.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchBoardById.pending, (state) => {
        state.boardLoading = true;
      })
      .addCase(fetchBoardById.fulfilled, (state, action) => {
        state.boardLoading = false;
        state.currentBoard = action.payload;
      })
      .addCase(fetchBoardById.rejected, (state, action) => {
        state.boardLoading = false;
        state.error = action.payload;
      })
      .addCase(createBoard.fulfilled, (state, action) => {
        state.boards.unshift(action.payload);
      })
      .addCase(updateBoard.fulfilled, (state, action) => {
        state.currentBoard = action.payload;
        const idx = state.boards.findIndex(b => b.id === action.payload.id);
        if (idx !== -1) state.boards[idx] = action.payload;
      })
      .addCase(deleteBoard.fulfilled, (state, action) => {
        state.boards = state.boards.filter(b => b.id !== action.payload);
        if (state.currentBoard?.id === action.payload) {
          state.currentBoard = null;
        }
      })
      .addCase(addBoardMember.fulfilled, (state, action) => {
        state.currentBoard = action.payload;
      })
      .addCase(removeBoardMember.fulfilled, (state, action) => {
        state.currentBoard = action.payload;
      });
  }
});

export const { clearCurrentBoard, updateBoardRealtime } = boardSlice.actions;
export default boardSlice.reducer;