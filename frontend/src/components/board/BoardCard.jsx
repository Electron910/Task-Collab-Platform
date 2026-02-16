import React from 'react';
import { useNavigate } from 'react-router-dom';
import Avatar from '../common/Avatar';
import '../../styles/board.css';

function BoardCard({ board }) {
  const navigate = useNavigate();

  return (
    <div
      className="board-card"
      style={{ backgroundColor: board.background_color || '#6366f1' }}
      onClick={() => navigate(`/board/${board.id}`)}
    >
      <div className="board-card-content">
        <h3 className="board-card-title">{board.title}</h3>
        {board.description && (
          <p className="board-card-desc">{board.description}</p>
        )}
      </div>
      <div className="board-card-footer">
        <div className="board-card-members">
          {board.members?.slice(0, 4).map(member => (
            <div key={member.id} className="member-avatar-wrapper">
              <Avatar
                name={member.name}
                color={member.avatar_color}
                size="sm"
              />
            </div>
          ))}
          {board.members?.length > 4 && (
            <span>+{board.members.length - 4}</span>
          )}
        </div>
      </div>
    </div>
  );
}

export default BoardCard;