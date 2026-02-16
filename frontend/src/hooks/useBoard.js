import { useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  fetchBoards,
  fetchBoardById,
  createBoard,
  updateBoard,
  deleteBoard,
  addBoardMember,
  removeBoardMember,
  clearCurrentBoard
} from '../store/slices/boardSlice';

export function useBoard() {
  const dispatch = useDispatch();
  const boardState = useSelector(state => state.boards);

  return {
    ...boardState,
    fetchBoards: (params) => dispatch(fetchBoards(params)),
    fetchBoardById: (id) => dispatch(fetchBoardById(id)),
    createBoard: (data) => dispatch(createBoard(data)),
    updateBoard: (id, data) => dispatch(updateBoard({ id, data })),
    deleteBoard: (id) => dispatch(deleteBoard(id)),
    addMember: (boardId, email, role) => dispatch(addBoardMember({ boardId, email, role })),
    removeMember: (boardId, memberId) => dispatch(removeBoardMember({ boardId, memberId })),
    clearCurrentBoard: () => dispatch(clearCurrentBoard())
  };
}