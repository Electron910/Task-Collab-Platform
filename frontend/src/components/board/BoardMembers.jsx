import React, { useState } from 'react';
import Modal from '../common/Modal';
import Avatar from '../common/Avatar';
import { useBoard } from '../../hooks/useBoard';
import { useToast } from '../../context/ToastContext';
import { useSelector } from 'react-redux';
import { FiUserPlus, FiX } from 'react-icons/fi';

function BoardMembers({ isOpen, onClose, board }) {
  const toast = useToast();
  const { addMember, removeMember } = useBoard();
  const currentUser = useSelector(state => state.auth.user);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    try {
      await addMember(board.id, email.trim(), 'member');
      toast.success('Member added successfully');
      setEmail('');
    } catch (err) {
      toast.error(err.message || 'Failed to add member');
    }
    setLoading(false);
  };

  const handleRemoveMember = async (memberId) => {
    try {
      await removeMember(board.id, memberId);
      toast.success('Member removed');
    } catch (err) {
      toast.error('Failed to remove member');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Board Members" width="480px">
      <form onSubmit={handleAddMember} style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="email"
            className="form-input"
            placeholder="Enter email to invite..."
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ flex: 1 }}
          />
          <button
            type="submit"
            className="auth-btn"
            style={{ width: 'auto', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 4 }}
            disabled={!email.trim() || loading}
          >
            <FiUserPlus size={14} />
            Add
          </button>
        </div>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {board?.members?.map(member => {
          const role = member.board_members?.role || 'member';
          const isOwner = role === 'owner';
          const isCurrentUser = member.id === currentUser?.id;

          return (
            <div
              key={member.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 12px',
                borderRadius: 8,
                background: 'var(--bg-hover)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Avatar name={member.name} color={member.avatar_color} />
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>
                    {member.name} {isCurrentUser && '(You)'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                    {member.email}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{
                  fontSize: '0.688rem',
                  fontWeight: 600,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: isOwner ? 'var(--primary-light)' : 'var(--bg-primary)',
                  color: isOwner ? 'var(--primary)' : 'var(--text-secondary)',
                  textTransform: 'uppercase'
                }}>
                  {role}
                </span>
                {!isOwner && !isCurrentUser && (
                  <button
                    onClick={() => handleRemoveMember(member.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--danger)',
                      padding: 4,
                      borderRadius: 4
                    }}
                    title="Remove member"
                  >
                    <FiX size={16} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}

export default BoardMembers;