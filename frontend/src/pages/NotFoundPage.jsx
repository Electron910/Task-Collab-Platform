import React from 'react';
import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: 24
    }}>
      <h1 style={{ fontSize: '4rem', marginBottom: 8, color: 'var(--primary)' }}>404</h1>
      <h2 style={{ marginBottom: 16 }}>Page Not Found</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link
        to="/dashboard"
        style={{
          padding: '10px 24px',
          background: 'var(--primary)',
          color: '#fff',
          borderRadius: 8,
          textDecoration: 'none',
          fontWeight: 500
        }}
      >
        Go to Dashboard
      </Link>
    </div>
  );
}

export default NotFoundPage;