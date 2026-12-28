import axios from 'axios';
import apiUrl from './apiUrl';
import saveSession from '../utils/saveSession';

let pending = null;

// Several requests can fail together. They all wait for the same refresh call.
export default function requestNewToken() {
  pending ??= axios
    .post(`${apiUrl}/auth/refresh-token`, { refreshToken: localStorage.getItem('refreshToken') })
    .then(({ data }) => {
      saveSession(data.data);
      return data.data.accessToken;
    })
    .finally(() => {
      pending = null;
    });
  return pending;
}
