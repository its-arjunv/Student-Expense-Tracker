import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

export default function ProtectedRoute({ children }) {
  const { currentUser, authReady } = useApp();
  const location = useLocation();

  if (!authReady) {
    return (
      <div className="container" style={{ padding: '48px 20px', textAlign: 'center' }}>
        <div className="loading-banner">
          <span className="spinner-dot" /> Checking student session...
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
