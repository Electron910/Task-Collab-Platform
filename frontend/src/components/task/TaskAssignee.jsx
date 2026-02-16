import React from 'react';
import Avatar from '../common/Avatar';

function TaskAssignee({ assignee }) {
  if (!assignee) return null;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <Avatar name={assignee.name} color={assignee.avatar_color} size="sm" />
      <span style={{ fontSize: '0.813rem', color: 'var(--text-secondary)' }}>
        {assignee.name}
      </span>
    </div>
  );
}

export default TaskAssignee;