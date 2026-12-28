import { Navigate, useSearchParams } from 'react-router-dom';
import OrdersPanel from '../components/orders/OrdersPanel';
import AddressesPanel from '../components/profile/AddressesPanel';
import DetailsPanel from '../components/profile/DetailsPanel';
import ProfileTabs from '../components/profile/ProfileTabs';
import WishlistPanel from '../components/profile/WishlistPanel';
import useAuth from '../context/useAuth';

const TABS = [
  { id: 'profile', label: 'Details', Panel: DetailsPanel },
  { id: 'orders', label: 'Orders', Panel: OrdersPanel },
  { id: 'addresses', label: 'Addresses', Panel: AddressesPanel },
  { id: 'wishlist', label: 'Wishlist', Panel: WishlistPanel },
];

export default function Profile() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const current = TABS.find(({ id }) => id === params.get('tab')) || TABS[0];

  if (!user) return <Navigate to="/auth" state={{ from: `/profile?tab=${current.id}` }} replace />;

  return (
    <div className="page space-y-6">
      <h1 className="text-4xl font-extrabold">Hello, {user.name.split(' ')[0]}</h1>
      <ProfileTabs tabs={TABS} current={current.id} />
      <current.Panel />
    </div>
  );
}
