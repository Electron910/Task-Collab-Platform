import React from 'react';
import { getInitials } from '../../utils/helpers';

function Avatar({ name, color, size = 'md', className = '' }) {
  const sizeClass = size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : '';

  return (
    <div
      className={`avatar ${sizeClass} ${className}`}
      style={{ backgroundColor: color || '#6366f1' }}
      title={name}
    >
      {getInitials(name)}
    </div>
  );
}

export default Avatar;