import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const AdminRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <h3>Učitavanje...</h3>
      </div>
    );
  }

  if (!user || (user.role !== 'admin' && !user.isAdmin)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminRoute;
