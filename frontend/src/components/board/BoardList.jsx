import React from 'react';
import BoardCard from './BoardCard';
import Loading from '../common/Loading';
import { FiClipboard } from 'react-icons/fi';
import '../../styles/board.css';

function BoardList({ boards, loading }) {
  if (loading) {
    return <Loading />;
  }

  if (!boards || boards.length === 0) {
    return (
      <div className="no-boards">
        <div className="no-boards-icon"><FiClipboard /></div>
        <p className="no-boards-text">No boards yet</p>
        <p className="no-boards-subtext">Create your first board to get started</p>
      </div>
    );
  }

  return (
    <div className="boards-grid">
      {boards.map(board => (
        <BoardCard key={board.id} board={board} />
      ))}
    </div>
  );
}

export default BoardList;