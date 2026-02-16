import React from 'react';
import '../../styles/common.css';

function Loading({ fullScreen = false }) {
  return (
    <div className={`loading-container ${fullScreen ? 'full-screen' : ''}`}>
      <div className="spinner"></div>
    </div>
  );
}

export default Loading;