import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  
  // If no JWT token is stored, redirect the user back to login page
  return token ? children : <Navigate to="/login" />;
};

export default ProtectedRoute;