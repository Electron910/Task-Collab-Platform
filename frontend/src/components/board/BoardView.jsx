import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import { fetchBoardById } from '../../store/slices/boardSlice';
import { useDragAndDrop } from '../../hooks/useDragAndDrop';
import { useSocketEvents } from '../../hooks/useSocket';
import BoardHeader from './BoardHeader';
import ListColumn from '../list/ListColumn';
import CreateListForm from '../list/CreateListForm';
import Loading from '../common/Loading';
import searchApi from '../../api/searchApi';
import '../../styles/board.css';

function BoardView() {
  const { boardId } = useParams();
  const dispatch = useDispatch();
  const { currentBoard, boardLoading } = useSelector(state => state.boards);
  const [searchResults, setSearchResults] = useState(null);
  const { onDragEnd } = useDragAndDrop(currentBoard);

  // Socket events
  const socketHandlers = useMemo(() => ({
    'board:updated': () => dispatch(fetchBoardById(boardId)),
    'list:created': () => dispatch(fetchBoardById(boardId)),
    'list:updated': () => dispatch(fetchBoardById(boardId)),
    'list:deleted': () => dispatch(fetchBoardById(boardId)),
    'task:created': () => dispatch(fetchBoardById(boardId)),
    'task:updated': () => dispatch(fetchBoardById(boardId)),
    'task:deleted': () => dispatch(fetchBoardById(boardId)),
    'task:moved': () => dispatch(fetchBoardById(boardId)),
    'member:added': () => dispatch(fetchBoardById(boardId)),
    'member:removed': () => dispatch(fetchBoardById(boardId))
  }), [boardId, dispatch]);

  const { joinBoard, leaveBoard } = useSocketEvents(socketHandlers);

  useEffect(() => {
    dispatch(fetchBoardById(boardId));
    joinBoard(boardId);

    return () => {
      leaveBoard(boardId);
    };
  }, [boardId, dispatch, joinBoard, leaveBoard]);

  const handleSearch = useCallback(async (term) => {
    if (!term.trim()) {
      setSearchResults(null);
      return;
    }
    try {
      const response = await searchApi.searchTasks(boardId, { q: term });
      setSearchResults(response.data.data);
    } catch (err) {
      console.error('Search failed:', err);
    }
  }, [boardId]);

  if (boardLoading && !currentBoard) {
    return <Loading />;
  }

  if (!currentBoard) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>
        Board not found
      </div>
    );
  }

  const lists = currentBoard.lists || [];

  // If search is active, highlight matching tasks
  const searchTaskIds = searchResults
    ? new Set(searchResults.map(t => t.id))
    : null;

  return (
    <div className="board-page">
      <BoardHeader board={currentBoard} onSearch={handleSearch} />

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="board-content">
          {lists.map(list => (
            <Droppable key={list.id} droppableId={list.id}>
              {(provided, snapshot) => (
                <div ref={provided.innerRef} {...provided.droppableProps}>
                  <ListColumn
                    list={list}
                    boardId={currentBoard.id}
                    searchTaskIds={searchTaskIds}
                    isDraggingOver={snapshot.isDraggingOver}
                  />
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          ))}
          <CreateListForm boardId={currentBoard.id} />
        </div>
      </DragDropContext>
    </div>
  );
}

export default BoardView;