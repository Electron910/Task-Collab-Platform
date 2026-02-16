import React, { useState, useRef, useEffect } from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { FiMoreHorizontal, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { useDispatch } from 'react-redux';
import { updateList, deleteList } from '../../store/slices/listSlice';
import { fetchBoardById } from '../../store/slices/boardSlice';
import TaskCard from '../task/TaskCard';
import CreateTaskForm from '../task/CreateTaskForm';
import ConfirmDialog from '../common/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import '../../styles/list.css';

function ListColumn({ list, boardId, searchTaskIds, isDraggingOver }) {
  const dispatch = useDispatch();
  const toast = useToast();
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(list.title);
  const [showAddTask, setShowAddTask] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const menuRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleTitleSave = async () => {
    if (editTitle.trim() && editTitle.trim() !== list.title) {
      try {
        await dispatch(updateList({ id: list.id, data: { title: editTitle.trim() } }));
        dispatch(fetchBoardById(boardId));
      } catch (err) {
        toast.error('Failed to update list');
      }
    } else {
      setEditTitle(list.title);
    }
    setIsEditing(false);
  };

  const handleDelete = async () => {
    try {
      await dispatch(deleteList(list.id));
      dispatch(fetchBoardById(boardId));
      toast.success('List deleted');
    } catch (err) {
      toast.error('Failed to delete list');
    }
  };

  const tasks = list.tasks || [];

  return (
    <div
      className="list-column"
      style={{
        borderColor: isDraggingOver ? 'var(--primary)' : undefined,
        background: isDraggingOver ? 'var(--primary-light)' : undefined
      }}
    >
      <div className="list-header">
        {isEditing ? (
          <input
            ref={inputRef}
            className="list-title-input"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleTitleSave}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleTitleSave();
              if (e.key === 'Escape') {
                setEditTitle(list.title);
                setIsEditing(false);
              }
            }}
          />
        ) : (
          <span className="list-title" onDoubleClick={() => setIsEditing(true)}>
            {list.title}
          </span>
        )}
        <span className="list-task-count">{tasks.length}</span>
        <div style={{ position: 'relative' }} ref={menuRef}>
          <button className="list-menu-btn" onClick={() => setShowMenu(!showMenu)}>
            <FiMoreHorizontal size={16} />
          </button>
          {showMenu && (
            <div className="list-dropdown">
              <button
                className="list-dropdown-item"
                onClick={() => { setIsEditing(true); setShowMenu(false); }}
              >
                <FiEdit2 size={14} /> Rename
              </button>
              <button
                className="list-dropdown-item danger"
                onClick={() => { setShowDeleteConfirm(true); setShowMenu(false); }}
              >
                <FiTrash2 size={14} /> Delete List
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="list-tasks">
        {showAddTask && (
          <CreateTaskForm
            boardId={boardId}
            listId={list.id}
            onClose={() => setShowAddTask(false)}
          />
        )}
        {tasks.map((task, index) => (
          <Draggable key={task.id} draggableId={task.id} index={index}>
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.draggableProps}
                {...provided.dragHandleProps}
              >
                <TaskCard
                  task={task}
                  boardId={boardId}
                  isDragging={snapshot.isDragging}
                  isHighlighted={searchTaskIds ? searchTaskIds.has(task.id) : false}
                  isSearchActive={searchTaskIds !== null}
                />
              </div>
            )}
          </Draggable>
        ))}
      </div>

      <div className="list-footer">
        <button className="add-task-btn" onClick={() => setShowAddTask(true)}>
          + Add a task
        </button>
      </div>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Delete List"
        message={`Delete "${list.title}" and all its tasks? This cannot be undone.`}
      />
    </div>
  );
}

export default ListColumn;