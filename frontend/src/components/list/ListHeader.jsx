import React from 'react';

function ListHeader({ title, count }) {
  return (
    <div className="list-header">
      <span className="list-title">{title}</span>
      <span className="list-task-count">{count}</span>
    </div>
  );
}

export default ListHeader;