import { useNavigate } from 'react-router-dom';
import useAuth from '../context/useAuth';
import askToConfirm from '../utils/askToConfirm';

export default function useLogout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return async () => {
    const isSure = await askToConfirm({
      title: 'Log out?',
      text: 'Your bag and wishlist stay saved for next time.',
      button: 'Log out',
    });
    if (!isSure) return;
    await logout();
    navigate('/');
  };
}
