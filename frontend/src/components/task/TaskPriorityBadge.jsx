import React from 'react';
import { PRIORITIES } from '../../utils/constants';

function TaskPriorityBadge({ priority }) {
  const p = PRIORITIES.find(pr => pr.value === priority);
  if (!p) return null;

  return (
    <span className={`priority-badge ${priority}`}>
      {p.label}
    </span>
  );
}

export default TaskPriorityBadge;