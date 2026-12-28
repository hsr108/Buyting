import { useEffect, useState } from 'react';
import authContext from './authContext';
import api from '../services/api';
import attempt from '../utils/attempt';
import clearSession from '../utils/clearSession';
import readSavedUser from '../utils/readSavedUser';
import saveSession from '../utils/saveSession';

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(readSavedUser);

  useEffect(() => {
    const forgetUser = () => setUser(null);
    window.addEventListener('auth-logout', forgetUser);
    return () => window.removeEventListener('auth-logout', forgetUser);
  }, []);

  const login = async (email, password) => {
    const result = await attempt(() => api.post('/auth/login', { email, password }), 'Could not log in.');
    if (!result.success) return result;
    if (result.data.user.role !== 'admin') {
      return { success: false, error: 'This account is not an admin account.' };
    }
    saveSession(result.data);
    setUser(result.data.user);
    return result;
  };

  const logout = async () => {
    await attempt(() => api.post('/auth/logout'));
    clearSession();
    setUser(null);
  };

  return <authContext.Provider value={{ user, login, logout }}>{children}</authContext.Provider>;
}
