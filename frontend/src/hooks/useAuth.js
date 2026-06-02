import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('auravoice_jwt') || null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      setLoading(true);
      const currentUser = await api.getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error('Auth verification failed', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth, token]);

  const login = async (username, password) => {
    setLoading(true);
    try {
      const data = await api.login(username, password);
      setUser(data.user);
      setToken(data.token);
      return data.user;
    } catch (err) {
      throw new Error('Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await api.logout();
      setUser(null);
      setToken(null);
    } catch (err) {
      console.error('Logout error', err);
    } finally {
      setLoading(false);
    }
  };

  return {
    user,
    token,
    loading,
    login,
    logout,
    checkAuth
  };
}
