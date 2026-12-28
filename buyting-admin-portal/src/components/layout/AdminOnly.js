import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../../context/useAuth';

export default function AdminOnly() {
  const { user } = useAuth();
  return user?.role === 'admin' ? <Outlet /> : <Navigate to="/login" replace />;
}
