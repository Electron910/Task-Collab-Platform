import React, { useState, useRef, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { createList } from '../../store/slices/listSlice';
import { fetchBoardById } from '../../store/slices/boardSlice';
import { useToast } from '../../context/ToastContext';
import { FiPlus } from 'react-icons/fi';
import '../../styles/list.css';

function CreateListForm({ boardId }) {
  const dispatch = useDispatch();
  const toast = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      await dispatch(createList({ title: title.trim(), board_id: boardId }));
      dispatch(fetchBoardById(boardId));
      setTitle('');
      toast.success('List created');
    } catch (err) {
      toast.error('Failed to create list');
    }
  };

  if (!isOpen) {
    return (
      <div className="create-list-wrapper">
        <button className="create-list-btn" onClick={() => setIsOpen(true)}>
          <FiPlus size={18} />
          Add another list
        </button>
      </div>
    );
  }

  return (
    <div className="create-list-wrapper">
      <form className="create-list-form" onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          type="text"
          placeholder="Enter list title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setIsOpen(false);
              setTitle('');
            }
          }}
        />
        <div className="create-list-actions">
          <button type="submit" className="create-list-submit" disabled={!title.trim()}>
            Add List
          </button>
          <button
            type="button"
            className="create-list-cancel"
            onClick={() => { setIsOpen(false); setTitle(''); }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateListForm;