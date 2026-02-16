import React from 'react';
import { FiX } from 'react-icons/fi';

function Toast({ message, type = 'info', onClose }) {
  return (
    <div className={`toast ${type}`}>
      <span>{message}</span>
      <button className="toast-close" onClick={onClose}>
        <FiX />
      </button>
    </div>
  );
}

export default Toast;