import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Sync token-based logins/logouts across tabs
  useEffect(() => {
    const handleLogoutEvent = () => {
      setUser(null);
      setError(null);
    };

    window.addEventListener('auth-logout', handleLogoutEvent);
    
    // Check if token exists and fetch profile to sync state on load
    const initAuth = async () => {
      const token = localStorage.getItem('accessToken');
      if (token) {
        try {
          const res = await api.get('/user/profile');
          if (res.data?.success && res.data?.data) {
            setUser(res.data.data);
            localStorage.setItem('user', JSON.stringify(res.data.data));
          }
        } catch (err) {
          console.error('Failed to restore session profile:', err);
          // Token might be expired, interceptor handles it, but if it fails completely:
          if (!localStorage.getItem('accessToken')) {
            setUser(null);
          }
        }
      }
      setLoading(false);
    };

    initAuth();

    return () => {
      window.removeEventListener('auth-logout', handleLogoutEvent);
    };
  }, []);

  const login = async (email, password) => {
    setError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data?.success && res.data?.data) {
        const { accessToken, refreshToken, user: userData } = res.data.data;
        
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        
        return { success: true };
      }
      throw new Error(res.data?.message || 'Login failed');
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Login failed';
      setError(errMsg);
      return { success: false, error: errMsg };
    }
  };

  const register = async (name, email, password) => {
    setError(null);
    try {
      const res = await api.post('/auth/register', { name, email, password });
      if (res.data?.success) {
        return { success: true, message: res.data.message };
      }
      throw new Error(res.data?.message || 'Registration failed');
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Registration failed';
      setError(errMsg);
      return { success: false, error: errMsg };
    }
  };

  const verifyEmail = async (email, otp) => {
    setError(null);
    try {
      const res = await api.post('/auth/verify-email', { email, otp });
      if (res.data?.success) {
        return { success: true };
      }
      throw new Error(res.data?.message || 'Verification failed');
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Verification failed';
      setError(errMsg);
      return { success: false, error: errMsg };
    }
  };

  const resendOtp = async (email) => {
    setError(null);
    try {
      const res = await api.post('/auth/resend-otp', { email });
      if (res.data?.success) {
        return { success: true, message: res.data.message };
      }
      throw new Error(res.data?.message || 'Resending OTP failed');
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Resending OTP failed';
      return { success: false, error: errMsg };
    }
  };

  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      await api.post('/auth/logout', { refreshToken });
    } catch (err) {
      console.error('Logout request failed:', err);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      setUser(null);
      setError(null);
    }
  };

  const refreshUserProfile = async () => {
    try {
      const res = await api.get('/user/profile');
      if (res.data?.success && res.data?.data) {
        setUser(res.data.data);
        localStorage.setItem('user', JSON.stringify(res.data.data));
      }
    } catch (err) {
      console.error('Failed to sync profile update:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        verifyEmail,
        resendOtp,
        logout,
        refreshUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
