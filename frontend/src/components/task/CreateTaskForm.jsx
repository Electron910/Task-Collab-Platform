import React, { useState, useRef, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { createTask } from '../../store/slices/taskSlice';
import { fetchBoardById } from '../../store/slices/boardSlice';
import { useToast } from '../../context/ToastContext';
import { FiX } from 'react-icons/fi';
import '../../styles/task.css';

function CreateTaskForm({ boardId, listId, onClose }) {
  const dispatch = useDispatch();
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    try {
      await dispatch(createTask({
        title: title.trim(),
        list_id: listId,
        board_id: boardId,
        priority: 'medium'
      })).unwrap();

      dispatch(fetchBoardById(boardId));
      setTitle('');
      toast.success('Task created');
    } catch (err) {
      toast.error(err || 'Failed to create task');
    }
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
    if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <form className="create-task-form" onSubmit={handleSubmit}>
      <textarea
        ref={textareaRef}
        placeholder="Enter a title for this task..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={handleKeyDown}
        rows={2}
      />
      <div className="create-task-actions">
        <button
          type="submit"
          className="create-task-submit"
          disabled={!title.trim() || loading}
        >
          {loading ? 'Adding...' : 'Add Task'}
        </button>
        <button type="button" className="create-task-cancel" onClick={onClose}>
          <FiX size={18} />
        </button>
      </div>
    </form>
  );
}

export default CreateTaskForm;