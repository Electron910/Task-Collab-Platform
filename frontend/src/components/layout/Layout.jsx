import React from 'react';
import Header from './Header';
import { SocketProvider } from '../../context/SocketContext';
import '../../styles/layout.css';

function Layout({ children }) {
  return (
    <SocketProvider>
      <div className="layout">
        <Header />
        <main className="layout-content">
          {children}
        </main>
      </div>
    </SocketProvider>
  );
}

export default Layout;