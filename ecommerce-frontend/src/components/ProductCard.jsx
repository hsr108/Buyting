import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { useCartWishlist } from '../context/CartWishlistContext';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isInWishlist } = useCartWishlist();
  
  const id = product._id || product.id;
  const isWishlisted = isInWishlist(id);

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(id);
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const result = await addToCart(id, 1);
    if (!result.success) {
      alert(result.error || 'Failed to add item to cart');
    }
  };

  // Find featured image or fallback to first image
  const displayImage = product.images?.find(img => img.isFeatured)?.url 
    || product.images?.[0]?.url 
    || 'https://via.placeholder.com/300?text=No+Image';

  // Format currency
  const formatPrice = (value) => `$${Number(value).toFixed(2)}`;

  return (
    <div className="group relative bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col h-full">
      {/* Wishlist Button */}
      <button
        onClick={handleWishlistToggle}
        className={`absolute top-3 right-3 p-2.5 rounded-full z-10 transition-all shadow-xs ${
          isWishlisted 
            ? 'bg-red-50 text-red-500 scale-110' 
            : 'bg-white/80 hover:bg-white text-slate-400 hover:text-red-500 hover:scale-105'
        } backdrop-blur-xs`}
      >
        <Heart size={18} fill={isWishlisted ? "currentColor" : "none"} />
      </button>

      {/* Sale/Discount Badge */}
      {product.discountPercentage > 0 && (
        <span className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full z-10 shadow-xs">
          -{product.discountPercentage}% OFF
        </span>
      )}

      {/* Product Image Link */}
      <Link to={`/products/${id}`} className="relative block overflow-hidden aspect-square bg-slate-50">
        <img
          src={displayImage}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {/* Out of Stock Overlay */}
        {!product.isInStock && (
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center">
            <span className="bg-slate-900/90 text-white text-xs font-bold px-4 py-1.5 rounded-full tracking-wider">OUT OF STOCK</span>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Category */}
          {product.category && (
            <p className="text-[11px] font-bold text-primary tracking-wider uppercase mb-1">
              {product.category.name || product.category}
            </p>
          )}

          {/* Title */}
          <Link to={`/products/${id}`} className="block">
            <h3 className="font-semibold text-slate-800 text-sm hover:text-primary transition-colors line-clamp-2 min-h-[40px] leading-tight">
              {product.name}
            </h3>
          </Link>

          {/* Ratings */}
          <div className="flex items-center gap-1 mt-2">
            <div className="flex items-center text-amber-400">
              <Star size={14} fill="currentColor" className="text-amber-400" />
            </div>
            <span className="text-xs font-bold text-slate-700">{product.averageRating?.toFixed(1) || '0.0'}</span>
            <span className="text-xs text-slate-400">({product.reviewCount || 0})</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          {/* Price */}
          <div className="flex flex-col">
            {product.discountPercentage > 0 ? (
              <>
                <span className="text-xs text-slate-400 line-through font-medium">
                  {formatPrice(product.price)}
                </span>
                <span className="text-base font-bold text-slate-900">
                  {formatPrice(product.discountedPrice || (product.price * (1 - product.discountPercentage/100)))}
                </span>
              </>
            ) : (
              <span className="text-base font-bold text-slate-900">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          {/* Add to Cart Button */}
          {product.isInStock ? (
            <button
              onClick={handleAddToCart}
              className="p-2.5 bg-slate-900 text-white hover:bg-primary rounded-xl transition-all shadow-md shadow-slate-900/10 hover:shadow-primary/20 hover:scale-105 active:scale-95"
              aria-label="Add to Cart"
            >
              <ShoppingCart size={16} />
            </button>
          ) : (
            <button
              disabled
              className="p-2.5 bg-slate-100 text-slate-400 rounded-xl cursor-not-allowed"
              aria-label="Out of stock"
            >
              <ShoppingCart size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
