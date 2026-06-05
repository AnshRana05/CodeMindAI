import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import useStore from '../../store';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  return children;
}
