import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <h3>Učitavanje...</h3>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/prijava" replace />;
  }

  return children;
};

export default ProtectedRoute;
