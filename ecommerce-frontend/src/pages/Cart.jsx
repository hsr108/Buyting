import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartWishlist } from '../context/CartWishlistContext';
import { useAuth } from '../context/AuthContext';
import { Trash2, Plus, Minus, ArrowRight, ShoppingCart, RefreshCw } from 'lucide-react';

export default function Cart() {
  const { user } = useAuth();
  const { cart, updateCartQty, removeFromCart, clearCart, loadingCart } = useCartWishlist();
  const navigate = useNavigate();

  const handleQtyChange = async (productId, currentQty, amount) => {
    const newQty = currentQty + amount;
    if (newQty >= 1 && newQty <= 99) {
      await updateCartQty(productId, newQty);
    }
  };

  const handleCheckoutClick = () => {
    if (!user) {
      navigate('/auth');
    } else {
      navigate('/checkout');
    }
  };

  if (loadingCart && cart.items.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <RefreshCw className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  // Calculate pricing values
  const subtotal = cart.summary?.totalPrice || cart.items.reduce((acc, item) => {
    const price = item.product?.discountedPrice || item.product?.price || 0;
    return acc + (price * item.quantity);
  }, 0);
  
  const shipping = subtotal > 100 || subtotal === 0 ? 0 : 9.99;
  const tax = subtotal * 0.08; // 8% estimated sales tax
  const total = subtotal + shipping + tax;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-8">Shopping Bag</h1>

      {cart.items.length === 0 ? (
        <div className="text-center py-20 bg-white border border-slate-100 rounded-3xl space-y-6">
          <div className="inline-flex p-5 bg-slate-50 text-slate-400 rounded-full">
            <ShoppingCart size={48} />
          </div>
          <div className="max-w-xs mx-auto space-y-2">
            <h2 className="text-xl font-bold text-slate-800">Your bag is empty</h2>
            <p className="text-sm text-slate-500">
              Browse our collections to find customizable and handcrafted lifestyle items.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex bg-slate-900 text-white font-semibold px-6 py-3 rounded-2xl hover:bg-primary transition-colors text-sm"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items List */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden p-6 space-y-6 shadow-xs">
              <div className="flex justify-between items-center border-b border-slate-50 pb-4">
                <h2 className="font-extrabold text-slate-800 text-lg">Items</h2>
                <button
                  onClick={clearCart}
                  className="text-xs font-bold text-red-500 hover:underline cursor-pointer"
                >
                  Clear Bag
                </button>
              </div>

              <div className="divide-y divide-slate-50">
                {cart.items.map((item) => {
                  const product = item.product;
                  if (!product) return null;
                  
                  const displayImage = product.images?.find(img => img.isFeatured)?.url 
                    || product.images?.[0]?.url 
                    || 'https://via.placeholder.com/150?text=No+Image';

                  const price = product.discountedPrice || (product.price * (1 - (product.discountPercentage || 0)/100));

                  return (
                    <div key={item._id || product._id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between py-6 first:pt-0 last:pb-0 gap-4">
                      {/* Product details info */}
                      <div className="flex items-center gap-4">
                        <Link to={`/products/${product._id}`} className="h-20 w-20 bg-slate-50 border border-slate-100 rounded-2xl overflow-hidden flex-shrink-0">
                          <img src={displayImage} alt={product.name} className="w-full h-full object-cover" />
                        </Link>
                        
                        <div className="space-y-1">
                          <Link to={`/products/${product._id}`} className="font-semibold text-slate-800 text-sm hover:text-primary transition-colors line-clamp-2 leading-tight">
                            {product.name}
                          </Link>
                          {product.category && (
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              {product.category.name || product.category}
                            </p>
                          )}
                          <p className="text-xs font-bold text-slate-800">${price.toFixed(2)}</p>
                        </div>
                      </div>

                      {/* Quantity & Action panel */}
                      <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t border-slate-50 pt-4 sm:border-t-0 sm:pt-0">
                        {/* Quantity picker */}
                        <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 px-2.5">
                          <button
                            onClick={() => handleQtyChange(product._id, item.quantity, -1)}
                            className="p-1.5 text-slate-500 hover:text-slate-800"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="w-8 text-center text-xs font-bold text-slate-800">{item.quantity}</span>
                          <button
                            onClick={() => handleQtyChange(product._id, item.quantity, 1)}
                            className="p-1.5 text-slate-500 hover:text-slate-800"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        {/* Subtotal */}
                        <span className="text-sm font-bold text-slate-900 w-16 text-right">
                          ${(price * item.quantity).toFixed(2)}
                        </span>

                        {/* Delete trigger */}
                        <button
                          onClick={() => removeFromCart(product._id)}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50/50 rounded-xl transition-colors cursor-pointer"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Cart Pricing summary - Right */}
          <div className="lg:col-span-4 bg-white border border-slate-100 rounded-3xl p-6 space-y-6 shadow-xs sticky top-24">
            <h2 className="font-extrabold text-slate-800 text-lg border-b border-slate-50 pb-4">Order Summary</h2>

            <div className="space-y-3.5 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-800">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Estimated Shipping</span>
                <span className="font-semibold text-slate-800">
                  {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Estimated Tax (8%)</span>
                <span className="font-semibold text-slate-800">${tax.toFixed(2)}</span>
              </div>
              
              <div className="border-t border-slate-100 pt-4 flex justify-between font-extrabold text-slate-900 text-base">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckoutClick}
              className="w-full bg-slate-900 hover:bg-primary text-white font-semibold py-3.5 px-4 rounded-2xl shadow-lg shadow-slate-900/10 hover:shadow-primary/20 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={18} />
            </button>

            <Link
              to="/shop"
              className="block text-center text-xs font-bold text-slate-500 hover:text-primary transition-colors hover:underline"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
