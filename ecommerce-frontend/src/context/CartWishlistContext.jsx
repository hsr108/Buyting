import React, { createContext, useState, useEffect, useContext } from 'react';
import { useAuth } from './AuthContext';
import api from '../services/api';

const CartWishlistContext = createContext(null);

export const CartWishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], summary: { totalItems: 0, totalPrice: 0 } });
  const [wishlist, setWishlist] = useState([]);
  const [loadingCart, setLoadingCart] = useState(false);
  const [loadingWishlist, setLoadingWishlist] = useState(false);

  // Fetch cart and wishlist when user logs in
  useEffect(() => {
    if (user) {
      fetchCart();
      fetchWishlist();
    } else {
      // Clear state when user logs out
      setCart({ items: [], summary: { totalItems: 0, totalPrice: 0 } });
      setWishlist([]);
    }
  }, [user]);

  const fetchCart = async () => {
    setLoadingCart(true);
    try {
      const res = await api.get('/user/cart');
      if (res.data?.success && res.data?.data) {
        setCart({
          items: res.data.data.items || [],
          summary: res.data.data.summary || { totalItems: 0, totalPrice: 0 }
        });
      }
    } catch (err) {
      console.error('Failed to fetch cart:', err);
    } finally {
      setLoadingCart(false);
    }
  };

  const fetchWishlist = async () => {
    setLoadingWishlist(true);
    try {
      const res = await api.get('/user/wishlist');
      if (res.data?.success && res.data?.data) {
        // The API returns either an array directly or inside a paginated structure
        const items = res.data.data.wishlist || res.data.data || [];
        setWishlist(items);
      }
    } catch (err) {
      console.error('Failed to fetch wishlist:', err);
    } finally {
      setLoadingWishlist(false);
    }
  };

  const addToCart = async (productId, quantity = 1) => {
    if (!user) {
      return { success: false, error: 'Please login to add items to cart' };
    }
    try {
      const res = await api.post('/user/cart', { productId, quantity });
      if (res.data?.success) {
        await fetchCart();
        return { success: true };
      }
      return { success: false, error: res.data?.message || 'Failed to add item' };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || 'Failed to add item' };
    }
  };

  const updateCartQty = async (productId, quantity) => {
    if (!user) return { success: false };
    try {
      const res = await api.patch(`/user/cart/${productId}`, { quantity });
      if (res.data?.success) {
        await fetchCart();
        return { success: true };
      }
      return { success: false };
    } catch (err) {
      console.error('Failed to update quantity:', err);
      return { success: false };
    }
  };

  const removeFromCart = async (productId) => {
    if (!user) return { success: false };
    try {
      const res = await api.delete(`/user/cart/${productId}`);
      if (res.data?.success) {
        await fetchCart();
        return { success: true };
      }
      return { success: false };
    } catch (err) {
      console.error('Failed to remove item from cart:', err);
      return { success: false };
    }
  };

  const clearCart = async () => {
    if (!user) return { success: false };
    try {
      const res = await api.delete('/user/cart');
      if (res.data?.success) {
        setCart({ items: [], summary: { totalItems: 0, totalPrice: 0 } });
        return { success: true };
      }
      return { success: false };
    } catch (err) {
      console.error('Failed to clear cart:', err);
      return { success: false };
    }
  };

  const toggleWishlist = async (productId) => {
    if (!user) {
      return { success: false, error: 'Please login to manage wishlist' };
    }
    
    const isExist = wishlist.some(item => (item.product?._id || item.product || item._id) === productId);
    
    try {
      if (isExist) {
        // Remove from wishlist
        const res = await api.delete(`/user/wishlist/${productId}`);
        if (res.data?.success) {
          setWishlist(prev => prev.filter(item => (item.product?._id || item.product || item._id) !== productId));
          return { success: true, added: false };
        }
      } else {
        // Add to wishlist
        const res = await api.post('/user/wishlist', { productId });
        if (res.data?.success) {
          await fetchWishlist();
          return { success: true, added: true };
        }
      }
      return { success: false };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || 'Failed to update wishlist' };
    }
  };

  const isInWishlist = (productId) => {
    return wishlist.some(item => {
      const id = item.product?._id || item.product || item._id;
      return id === productId;
    });
  };

  return (
    <CartWishlistContext.Provider
      value={{
        cart,
        wishlist,
        loadingCart,
        loadingWishlist,
        fetchCart,
        fetchWishlist,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isInWishlist
      }}
    >
      {children}
    </CartWishlistContext.Provider>
  );
};

export const useCartWishlist = () => useContext(CartWishlistContext);
export default CartWishlistContext;
