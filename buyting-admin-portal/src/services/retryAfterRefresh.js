import axios from 'axios';
import requestNewToken from './requestNewToken';
import clearSession from '../utils/clearSession';

// On the first 401, get a new token and send the same request again.
export default async function retryAfterRefresh(error) {
  const request = error.config;
  const isExpired = error.response?.status === 401 && !request._retry;
  // A 401 from /auth means "wrong password", not "token expired".
  if (!isExpired || request.url.startsWith('/auth/') || !localStorage.getItem('refreshToken')) {
    return Promise.reject(error);
  }

  try {
    const token = await requestNewToken();
    request.headers.Authorization = `Bearer ${token}`;
    request._retry = true;
  } catch {
    clearSession();
    window.dispatchEvent(new Event('auth-logout'));
    return Promise.reject(error);
  }
  return axios(request);
}
