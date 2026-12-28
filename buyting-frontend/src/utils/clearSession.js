export default function clearSession() {
  ['accessToken', 'refreshToken', 'user'].forEach((key) => localStorage.removeItem(key));
}
