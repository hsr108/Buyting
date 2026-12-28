import axios from 'axios';
import apiUrl from './apiUrl';
import attachToken from './attachToken';
import retryAfterRefresh from './retryAfterRefresh';

const api = axios.create({ baseURL: apiUrl, withCredentials: true });

api.interceptors.request.use(attachToken);
api.interceptors.response.use((response) => response, retryAfterRefresh);

export default api;
