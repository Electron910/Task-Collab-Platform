import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUsers, FiActivity, FiTrash2, FiSearch } from 'react-icons/fi';
import Avatar from '../common/Avatar';
import SearchBar from '../common/SearchBar';
import BoardMembers from './BoardMembers';
import Modal from '../common/Modal';
import ConfirmDialog from '../common/ConfirmDialog';
import ActivityFeed from '../activity/ActivityFeed';
import { useBoard } from '../../hooks/useBoard';
import { useToast } from '../../context/ToastContext';
import '../../styles/board.css';

function BoardHeader({ board, onSearch }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { deleteBoard } = useBoard();
  const [showMembers, setShowMembers] = useState(false);
  const [showActivity, setShowActivity] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  const handleDelete = async () => {
    try {
      await deleteBoard(board.id);
      toast.success('Board deleted');
      navigate('/dashboard');
    } catch (err) {
      toast.error('Failed to delete board');
    }
  };

  if (!board) return null;

  return (
    <>
      <div className="board-header">
        <div className="board-header-left">
          <h2 className="board-title">{board.title}</h2>
          <div className="board-members-section">
            <div className="member-avatars">
              {board.members?.slice(0, 5).map(member => (
                <div key={member.id} className="member-avatar-wrapper">
                  <Avatar name={member.name} color={member.avatar_color} size="sm" />
                </div>
              ))}
            </div>
            <button className="add-member-btn" onClick={() => setShowMembers(true)} title="Manage members">
              <FiUsers size={14} />
            </button>
          </div>
        </div>

        <div className="board-header-right">
          {showSearch ? (
            <div style={{ width: 250 }}>
              <SearchBar onSearch={onSearch} placeholder="Search tasks..." />
            </div>
          ) : null}

          <button className="board-header-btn" onClick={() => setShowSearch(!showSearch)}>
            <FiSearch size={14} />
          </button>

          <button className="board-header-btn" onClick={() => setShowActivity(true)}>
            <FiActivity size={14} />
            <span>Activity</span>
          </button>

          <button
            className="board-header-btn"
            onClick={() => setShowDelete(true)}
            style={{ color: 'var(--danger)' }}
          >
            <FiTrash2 size={14} />
          </button>
        </div>
      </div>

      <BoardMembers
        isOpen={showMembers}
        onClose={() => setShowMembers(false)}
        board={board}
      />

      <Modal
        isOpen={showActivity}
        onClose={() => setShowActivity(false)}
        title="Activity Log"
        width="600px"
      >
        <ActivityFeed boardId={board.id} />
      </Modal>

      <ConfirmDialog
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title="Delete Board"
        message="This will permanently delete this board and all its lists and tasks. This action cannot be undone."
      />
    </>
  );
}

export default BoardHeader;