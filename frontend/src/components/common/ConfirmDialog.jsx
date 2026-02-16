import React from 'react';
import Modal from './Modal';
import { FiAlertTriangle } from 'react-icons/fi';

function ConfirmDialog({ isOpen, onClose, onConfirm, title, message }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} width="400px">
      <div className="confirm-dialog">
        <div className="confirm-dialog-icon">
          <FiAlertTriangle />
        </div>
        <h3 style={{ marginBottom: '8px' }}>{title || 'Are you sure?'}</h3>
        <p className="confirm-dialog-message">
          {message || 'This action cannot be undone.'}
        </p>
        <div className="confirm-dialog-actions">
          <button className="confirm-btn secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="confirm-btn primary" onClick={() => { onConfirm(); onClose(); }}>
            Confirm
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default ConfirmDialog;