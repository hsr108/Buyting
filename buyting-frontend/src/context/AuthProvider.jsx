import { useCallback, useEffect, useState } from 'react';
import authContext from './authContext';
import api from '../services/api';
import attempt from '../utils/attempt';
import clearSession from '../utils/clearSession';
import readSavedUser from '../utils/readSavedUser';
import saveSession from '../utils/saveSession';

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(readSavedUser);

  const refreshUserProfile = useCallback(async () => {
    const result = await attempt(() => api.get('/user/profile'));
    if (result.success) {
      saveSession({ user: result.data });
      setUser(result.data);
    }
  }, []);

  useEffect(() => {
    const forgetUser = () => setUser(null);
    window.addEventListener('auth-logout', forgetUser);
    if (localStorage.getItem('accessToken')) refreshUserProfile();
    return () => window.removeEventListener('auth-logout', forgetUser);
  }, [refreshUserProfile]);

  const login = async (email, password) => {
    const result = await attempt(() => api.post('/auth/login', { email, password }), 'Could not log in.');
    if (result.success) {
      saveSession(result.data);
      setUser(result.data.user);
    }
    return result;
  };

  const logout = async () => {
    await attempt(() => api.post('/auth/logout', { refreshToken: localStorage.getItem('refreshToken') }));
    clearSession();
    setUser(null);
  };

  const register = (details) => attempt(() => api.post('/auth/register', details), 'Could not create the account.');
  const verifyEmail = (email, otp) => attempt(() => api.post('/auth/verify-email', { email, otp }), 'Could not check the code.');
  const resendOtp = (email) => attempt(() => api.post('/auth/resend-otp', { email }), 'Could not send a new code.');

  const value = { user, login, logout, register, verifyEmail, resendOtp, refreshUserProfile };

  return <authContext.Provider value={value}>{children}</authContext.Provider>;
}
