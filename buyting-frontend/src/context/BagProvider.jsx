import { useCallback, useEffect, useState } from 'react';
import bagContext from './bagContext';
import useAuth from './useAuth';
import emptyCart from '../constants/emptyCart';
import api from '../services/api';
import attempt from '../utils/attempt';

const LOGIN_FIRST = { success: false, error: 'Please log in first.' };

// Holds the cart and the wishlist of the logged-in user.
export default function BagProvider({ children }) {
  const { user } = useAuth();
  const userId = user?._id;
  const [cart, setCart] = useState(emptyCart);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(Boolean(userId));

  const fetchCart = useCallback(async () => {
    const result = await attempt(() => api.get('/user/cart'));
    if (result.success) setCart(result.data);
  }, []);

  const fetchWishlist = useCallback(async () => {
    const result = await attempt(() => api.get('/user/wishlist', { params: { limit: 100 } }));
    if (result.success) setWishlist(result.data.items);
  }, []);

  useEffect(() => {
    if (!userId) {
      setCart(emptyCart);
      setWishlist([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([fetchCart(), fetchWishlist()]).then(() => setLoading(false));
  }, [userId, fetchCart, fetchWishlist]);

  const change = async (request, refresh) => {
    if (!userId) return LOGIN_FIRST;
    const result = await attempt(request);
    if (result.success) await refresh();
    return result;
  };

  const addToCart = (productId, quantity = 1) =>
    change(() => api.post('/user/cart', { productId, quantity }), fetchCart);
  const updateCartQty = (productId, quantity) =>
    change(() => api.patch(`/user/cart/${productId}`, { quantity }), fetchCart);
  const removeFromCart = (productId) => change(() => api.delete(`/user/cart/${productId}`), fetchCart);

  const isInWishlist = (productId) => wishlist.some((item) => item._id === productId);
  const toggleWishlist = (productId) =>
    change(
      () =>
        isInWishlist(productId)
          ? api.delete(`/user/wishlist/${productId}`)
          : api.post('/user/wishlist', { productId }),
      fetchWishlist,
    );

  const value = {
    cart, wishlist, loading, fetchCart, addToCart, updateCartQty, removeFromCart, isInWishlist, toggleWishlist,
  };

  return <bagContext.Provider value={value}>{children}</bagContext.Provider>;
}
