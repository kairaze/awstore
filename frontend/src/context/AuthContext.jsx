import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchApi, setAuthToken, removeAuthToken } from '../api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = async () => {
    try {
      const res = await fetchApi('/auth.php?action=me');
      if (res && res.authenticated && res.user) {
        setUser(res.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const login = async (userInput, password) => {
    const res = await fetchApi('/auth.php?action=login', {
      method: 'POST',
      body: JSON.stringify({ user_input: userInput, password }),
    });
    if (res.success && res.user) {
      if (res.token) setAuthToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const register = async (username, email, password, cpass) => {
    const res = await fetchApi('/auth.php?action=register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password, cpass }),
    });
    if (res.success && res.user) {
      if (res.token) setAuthToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const logout = async () => {
    try {
      await fetchApi('/auth.php?action=logout', { method: 'POST' });
    } catch (e) {
      console.warn("Logout error:", e);
    } finally {
      removeAuthToken();
      setUser(null);
    }
  };

  const updateToken = (newToken) => {
    setUser(prev => prev ? { ...prev, token: newToken } : prev);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, checkAuth, updateToken }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

