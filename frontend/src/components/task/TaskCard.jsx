import React, { useState } from 'react';
import { FiCalendar } from 'react-icons/fi';
import Avatar from '../common/Avatar';
import TaskPriorityBadge from './TaskPriorityBadge';
import TaskDetail from './TaskDetail';
import Modal from '../common/Modal';
import { formatDate, isOverdue, isDueSoon } from '../../utils/helpers';
import '../../styles/task.css';

function TaskCard({ task, boardId, isDragging, isHighlighted, isSearchActive }) {
  const [showDetail, setShowDetail] = useState(false);

  const dueDateClass = task.due_date
    ? isOverdue(task.due_date) ? 'overdue' : isDueSoon(task.due_date) ? 'soon' : ''
    : '';

  return (
    <>
      <div
        className={`task-card ${isDragging ? 'dragging' : ''} ${task.is_completed ? 'completed' : ''}`}
        onClick={() => setShowDetail(true)}
        style={{
          opacity: isSearchActive && !isHighlighted ? 0.3 : 1,
          transition: 'opacity 0.2s'
        }}
      >
        <div className={`task-priority ${task.priority}`}></div>

        {task.labels && task.labels.length > 0 && (
          <div className="task-labels">
            {task.labels.map((label, idx) => (
              <span
                key={idx}
                className="task-label"
                style={{
                  backgroundColor: `hsl(${(idx * 60) % 360}, 70%, 92%)`,
                  color: `hsl(${(idx * 60) % 360}, 70%, 35%)`
                }}
              >
                {label}
              </span>
            ))}
          </div>
        )}

        <div className="task-card-title">{task.title}</div>

        <div className="task-card-footer">
          <div className="task-card-meta">
            <TaskPriorityBadge priority={task.priority} />
            {task.due_date && (
              <span className={`task-due-date ${dueDateClass}`}>
                <FiCalendar size={10} />
                {formatDate(task.due_date)}
              </span>
            )}
          </div>
          {task.assignee && (
            <Avatar
              name={task.assignee.name}
              color={task.assignee.avatar_color}
              size="sm"
            />
          )}
        </div>
      </div>

      <Modal
        isOpen={showDetail}
        onClose={() => setShowDetail(false)}
        title="Task Details"
        width="640px"
      >
        <TaskDetail
          task={task}
          boardId={boardId}
          onClose={() => setShowDetail(false)}
        />
      </Modal>
    </>
  );
}

export default TaskCard;