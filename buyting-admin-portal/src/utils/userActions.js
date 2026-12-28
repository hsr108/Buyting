import api from '../services/api';

// What an admin can do to a user, in the shape that ConfirmDialog needs.
// Blocking is shown only when the API really stores isActive.
export default function userActions(user, reload, leave) {
  const isAdmin = user.role === 'admin';
  const canBlock = typeof user.isActive === 'boolean';
  const url = `/admin/users/${user._id}`;

  return [
    {
      title: isAdmin ? 'Remove admin rights?' : 'Make this user an admin?',
      text: isAdmin ? `${user.name} will be a normal customer.` : `${user.name} will be able to change products, orders and users.`,
      button: isAdmin ? 'Remove admin rights' : 'Make admin',
      color: 'primary',
      request: () => api.patch(`${url}/role`, { role: isAdmin ? 'user' : 'admin' }),
      onDone: reload,
    },
    canBlock && {
      title: user.isActive ? 'Block this user?' : 'Unblock this user?',
      text: user.isActive ? `${user.name} will be marked as blocked.` : `${user.name} will be active again.`,
      button: user.isActive ? 'Block user' : 'Unblock user',
      color: 'warning',
      request: () => api.patch(`${url}/toggle-active`),
      onDone: reload,
    },
    {
      title: 'Delete this user?',
      text: `${user.name} will be deleted. If they have orders, the account is closed instead, so the orders stay.`,
      button: 'Delete user',
      color: 'error',
      request: () => api.delete(url),
      onDone: leave,
    },
  ].filter(Boolean);
}
