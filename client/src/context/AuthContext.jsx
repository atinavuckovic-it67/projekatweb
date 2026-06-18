import React, { createContext, useState, useEffect, useContext } from 'react';
import API from '../services/api';

export const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth mora biti unutar AuthProvider-a');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('userInfo');
    if (stored) {
      setUserInfo(JSON.parse(stored));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const { data } = await API.post('/auth/login', {
        email: email.trim().toLowerCase(),
        password
      });
      // Normalize: combine firstName+lastName into name if needed
      const normalized = {
        ...data,
        name: data.name || `${data.firstName || ''} ${data.lastName || ''}`.trim(),
        isAdmin: data.isAdmin || data.role === 'admin',
      };
      setUserInfo(normalized);
      localStorage.setItem('userInfo', JSON.stringify(normalized));
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return { success: false, error: message };
    }
  };

  const register = async (firstName, lastName, email, password) => {
    try {
      const { data } = await API.post('/auth/register', {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        password
      });
      const normalized = {
        ...data,
        name: data.name || `${data.firstName || ''} ${data.lastName || ''}`.trim(),
        isAdmin: data.isAdmin || data.role === 'admin',
      };
      setUserInfo(normalized);
      localStorage.setItem('userInfo', JSON.stringify(normalized));
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return { success: false, error: message };
    }
  };

  const logout = () => {
    setUserInfo(null);
    localStorage.removeItem('userInfo');
  };

  const updateUserInfo = (data) => {
    const normalized = {
      ...userInfo,
      ...data,
      name: data.name || `${data.firstName || ''} ${data.lastName || ''}`.trim(),
      isAdmin: data.isAdmin || data.role === 'admin',
    };
    setUserInfo(normalized);
    localStorage.setItem('userInfo', JSON.stringify(normalized));
  };

  // Legacy aliases for compatibility
  const user = userInfo;
  const updateProfile = async (profileData) => {
    try {
      const { data } = await API.put('/auth/profile', profileData);
      updateUserInfo(data);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  };

  return (
    <AuthContext.Provider value={{ userInfo, user, loading, login, register, logout, updateUserInfo, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};
