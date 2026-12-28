import { Link, useNavigate } from 'react-router-dom';
import { Heart, LogOut, ShoppingBag, User } from 'lucide-react';
import useAuth from '../../context/useAuth';
import useBag from '../../context/useBag';

export default function AccountLinks() {
  const { user, logout } = useAuth();
  const { cart } = useBag();
  const navigate = useNavigate();
  const count = cart.summary.totalItems;

  const leave = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="ml-auto flex items-center">
      {user && (
        <Link to="/profile?tab=wishlist" aria-label="Wishlist" className="icon-btn hidden hover:bg-ink/5 sm:grid">
          <Heart size={20} />
        </Link>
      )}
      <Link to="/cart" aria-label={`Bag, ${count} items`} className="icon-btn relative hover:bg-ink/5">
        <ShoppingBag size={20} />
        {count > 0 && (
          <span className="absolute top-0.5 right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-bold">
            {count}
          </span>
        )}
      </Link>
      {user ? (
        <>
          <Link to="/profile" aria-label={`Account of ${user.name}`} className="icon-btn hover:bg-ink/5">
            <User size={20} />
          </Link>
          <button type="button" aria-label="Log out" className="icon-btn hidden hover:bg-ink/5 sm:grid" onClick={leave}>
            <LogOut size={20} />
          </button>
        </>
      ) : (
        <Link to="/auth" className="btn btn-primary ml-1">
          Log in
        </Link>
      )}
    </div>
  );
}
