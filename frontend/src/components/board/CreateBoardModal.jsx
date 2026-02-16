import React, { useState } from 'react';
import Modal from '../common/Modal';
import { BOARD_COLORS } from '../../utils/constants';

function CreateBoardModal({ isOpen, onClose, onSubmit }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [backgroundColor, setBackgroundColor] = useState(BOARD_COLORS[0]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        background_color: backgroundColor
      });
      setTitle('');
      setDescription('');
      setBackgroundColor(BOARD_COLORS[0]);
      onClose();
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Board">
      <form onSubmit={handleSubmit}>
        <div className="form-group" style={{ marginBottom: 16 }}>
          <label>Board Title *</label>
          <input
            type="text"
            className="form-input"
            placeholder="Enter board title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />
        </div>

        <div className="form-group" style={{ marginBottom: 16 }}>
          <label>Description</label>
          <textarea
            className="form-input"
            placeholder="Board description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            style={{ resize: 'vertical' }}
          />
        </div>

        <div className="form-group" style={{ marginBottom: 24 }}>
          <label>Background Color</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
            {BOARD_COLORS.map(color => (
              <button
                key={color}
                type="button"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  backgroundColor: color,
                  border: backgroundColor === color ? '3px solid #1e293b' : '3px solid transparent',
                  cursor: 'pointer',
                  transition: 'transform 0.15s'
                }}
                onClick={() => setBackgroundColor(color)}
              />
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button
            type="button"
            className="confirm-btn secondary"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="auth-btn"
            style={{ width: 'auto', padding: '8px 24px' }}
            disabled={!title.trim() || loading}
          >
            {loading ? 'Creating...' : 'Create Board'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default CreateBoardModal;