import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Avatar from '../common/Avatar';
import { FiLogOut } from 'react-icons/fi';
import '../../styles/layout.css';

function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-left">
        <Link to="/dashboard" className="header-logo">
          TaskCollab
        </Link>
        <nav className="header-nav">
          <Link to="/dashboard" className="header-nav-link">
            Boards
          </Link>
        </nav>
      </div>

      <div className="header-right">
        <div className="header-user">
          <Avatar name={user?.name} color={user?.avatar_color} size="sm" />
          <span>{user?.name}</span>
        </div>
        <button className="header-logout-btn" onClick={handleLogout}>
          <FiLogOut size={14} />
          <span style={{ marginLeft: 4 }}>Logout</span>
        </button>
      </div>
    </header>
  );
}

export default Header;