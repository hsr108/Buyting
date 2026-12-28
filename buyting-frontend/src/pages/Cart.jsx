import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import CartItem from '../components/cart/CartItem';
import OrderSummary from '../components/cart/OrderSummary';
import EmptyState from '../components/ui/EmptyState';
import Spinner from '../components/ui/Spinner';
import useAuth from '../context/useAuth';
import useBag from '../context/useBag';

export default function Cart() {
  const { user } = useAuth();
  const { cart, loading } = useBag();

  if (loading) return <Spinner label="Loading your bag" />;
  if (!cart.items.length) {
    return (
      <div className="page">
        <EmptyState
          icon={ShoppingBag}
          title="Your bag is empty"
          text={user ? 'Add something you like and it will show up here.' : 'Log in to see the items you saved.'}
          to={user ? '/shop' : '/auth'}
          action={user ? 'Go to the shop' : 'Log in'}
        />
      </div>
    );
  }

  return (
    <div className="page space-y-6">
      <h1 className="text-4xl font-extrabold">Your bag</h1>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
        <ul className="card divide-y divide-line px-5">
          {cart.items.map((item) => (
            <CartItem key={item._id} item={item} />
          ))}
        </ul>
        <OrderSummary summary={cart.summary}>
          <Link to="/checkout" className="btn btn-accent w-full">
            Go to checkout
          </Link>
        </OrderSummary>
      </div>
    </div>
  );
}
