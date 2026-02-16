import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateTask, deleteTask } from '../../store/slices/taskSlice';
import { fetchBoardById } from '../../store/slices/boardSlice';
import { useToast } from '../../context/ToastContext';
import { PRIORITIES } from '../../utils/constants';
import Avatar from '../common/Avatar';
import ConfirmDialog from '../common/ConfirmDialog';
import '../../styles/task.css';

function TaskDetail({ task, boardId, onClose }) {
  const dispatch = useDispatch();
  const toast = useToast();
  const { currentBoard } = useSelector(state => state.boards);

  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [priority, setPriority] = useState(task.priority);
  const [dueDate, setDueDate] = useState(task.due_date || '');
  const [assigneeId, setAssigneeId] = useState(task.assignee_id || '');
  const [isCompleted, setIsCompleted] = useState(task.is_completed || false);
  const [labelsText, setLabelsText] = useState((task.labels || []).join(', '));
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTitle(task.title);
    setDescription(task.description || '');
    setPriority(task.priority);
    setDueDate(task.due_date || '');
    setAssigneeId(task.assignee_id || '');
    setIsCompleted(task.is_completed || false);
    setLabelsText((task.labels || []).join(', '));
  }, [task]);

  const members = currentBoard?.members || [];

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error('Title is required');
      return;
    }

    setSaving(true);
    try {
      const labels = labelsText
        .split(',')
        .map(l => l.trim())
        .filter(l => l.length > 0);

      await dispatch(updateTask({
        id: task.id,
        data: {
          title: title.trim(),
          description: description.trim() || null,
          priority,
          due_date: dueDate || null,
          assignee_id: assigneeId || null,
          is_completed: isCompleted,
          labels
        }
      })).unwrap();

      dispatch(fetchBoardById(boardId));
      toast.success('Task updated');
      onClose();
    } catch (err) {
      toast.error(err || 'Failed to update task');
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    try {
      await dispatch(deleteTask(task.id)).unwrap();
      dispatch(fetchBoardById(boardId));
      toast.success('Task deleted');
      onClose();
    } catch (err) {
      toast.error('Failed to delete task');
    }
  };

  const handleToggleComplete = async () => {
    const newVal = !isCompleted;
    setIsCompleted(newVal);
    try {
      await dispatch(updateTask({
        id: task.id,
        data: { is_completed: newVal }
      })).unwrap();
      dispatch(fetchBoardById(boardId));
    } catch (err) {
      setIsCompleted(!newVal);
    }
  };

  return (
    <>
      <div className="task-detail">
        <div className="task-detail-header">
          <div className="task-detail-title" style={{ flex: 1 }}>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{
                width: '100%',
                fontSize: '1.25rem',
                fontWeight: 600,
                border: '1px solid transparent',
                borderRadius: 4,
                padding: '4px 8px'
              }}
            />
          </div>
          <button
            onClick={handleToggleComplete}
            style={{
              padding: '6px 14px',
              borderRadius: 6,
              fontSize: '0.813rem',
              fontWeight: 500,
              border: 'none',
              cursor: 'pointer',
              background: isCompleted ? 'var(--success)' : 'var(--bg-hover)',
              color: isCompleted ? '#fff' : 'var(--text-primary)',
              transition: 'all 0.2s'
            }}
          >
            {isCompleted ? '✓ Completed' : 'Mark Complete'}
          </button>
        </div>

        <div className="task-detail-body">
          <div className="task-detail-main">
            <div className="task-detail-section">
              <span className="task-detail-label">Description</span>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a description..."
                style={{
                  width: '100%',
                  minHeight: 100,
                  padding: 10,
                  border: '1px solid var(--border-color)',
                  borderRadius: 8,
                  resize: 'vertical',
                  fontSize: '0.875rem',
                  lineHeight: 1.6,
                  fontFamily: 'var(--font-family)'
                }}
              />
            </div>

            <div className="task-detail-section">
              <span className="task-detail-label">Labels (comma separated)</span>
              <input
                type="text"
                className="form-input"
                value={labelsText}
                onChange={(e) => setLabelsText(e.target.value)}
                placeholder="e.g. frontend, urgent, design"
              />
            </div>

            {task.creator && (
              <div className="task-detail-section">
                <span className="task-detail-label">Created by</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                  <Avatar name={task.creator.name} color={task.creator.avatar_color} size="sm" />
                  <span style={{ fontSize: '0.875rem' }}>{task.creator.name}</span>
                </div>
              </div>
            )}
          </div>

          <div className="task-detail-sidebar">
            <div className="task-detail-section">
              <span className="task-detail-label">Priority</span>
              <select
                className="task-detail-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                {PRIORITIES.map(p => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>

            <div className="task-detail-section">
              <span className="task-detail-label">Due Date</span>
              <input
                type="date"
                className="task-detail-date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            <div className="task-detail-section">
              <span className="task-detail-label">Assignee</span>
              <select
                className="task-detail-select"
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
              >
                <option value="">Unassigned</option>
                {members.map(member => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
              {assigneeId && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                  {(() => {
                    const assignee = members.find(m => m.id === assigneeId);
                    if (!assignee) return null;
                    return (
                      <>
                        <Avatar name={assignee.name} color={assignee.avatar_color} size="sm" />
                        <span style={{ fontSize: '0.813rem' }}>{assignee.name}</span>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>

            <div className="task-detail-section">
              <span className="task-detail-label">List</span>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                {task.list?.title || currentBoard?.lists?.find(l => l.id === task.list_id)?.title || 'Unknown'}
              </span>
            </div>
          </div>
        </div>

        <div className="task-detail-actions">
          <button className="task-save-btn" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button className="task-delete-btn" onClick={() => setShowDeleteConfirm(true)}>
            Delete Task
          </button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Delete Task"
        message={`Delete "${task.title}"? This action cannot be undone.`}
      />
    </>
  );
}

export default TaskDetail;