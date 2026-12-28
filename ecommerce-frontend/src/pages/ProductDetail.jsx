import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCartWishlist } from '../context/CartWishlistContext';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import { Star, ShoppingCart, Heart, RefreshCw, ChevronRight, Plus, Minus, MessageSquare, Send } from 'lucide-react';

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart, toggleWishlist, isInWishlist } = useCartWishlist();

  // States
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);
  
  // Review form states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMsg, setReviewMsg] = useState('');

  const isWishlisted = product ? isInWishlist(product._id || product.id) : false;

  useEffect(() => {
    const fetchProductDetails = async () => {
      setLoading(true);
      try {
        const [detailRes, relatedRes] = await Promise.all([
          api.get(`/public/products/${id}`),
          api.get(`/public/products/${id}/related?limit=4`)
        ]);

        if (detailRes.data?.success && detailRes.data?.data) {
          setProduct(detailRes.data.data);
          // Set initial active photo
          const featuredImg = detailRes.data.data.images?.find(img => img.isFeatured)?.url 
            || detailRes.data.data.images?.[0]?.url;
          setActiveImage(featuredImg || 'https://via.placeholder.com/600?text=No+Image');
          
          // Set reviews if present in product details (the product schema often aggregates reviews)
          setReviews(detailRes.data.data.reviews || []);
        }

        if (relatedRes.data?.success) {
          setRelated(relatedRes.data.data || []);
        }
      } catch (err) {
        console.error('Failed to load product details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();
    // Reset quantity on page change
    setQuantity(1);
  }, [id]);

  const handleAddToCart = async () => {
    const result = await addToCart(product._id, quantity);
    if (result.success) {
      alert(`Added ${quantity} item(s) to cart successfully!`);
    } else {
      alert(result.error || 'Failed to add item');
    }
  };

  const handleWishlistToggle = () => {
    toggleWishlist(product._id);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please login to write a review');
      return;
    }
    
    setSubmittingReview(true);
    setReviewMsg('');
    
    try {
      const res = await api.post('/user/reviews', {
        productId: product._id,
        rating,
        comment
      });
      
      if (res.data?.success) {
        setReviewMsg('Review submitted successfully!');
        setComment('');
        // Re-add local review or fetch product data again
        const newReview = {
          _id: Date.now().toString(),
          user: { name: user.name },
          rating,
          comment,
          createdAt: new Date().toISOString()
        };
        setReviews(prev => [newReview, ...prev]);
      }
    } catch (err) {
      setReviewMsg(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <RefreshCw className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Product Not Found</h2>
        <p className="text-slate-500">The product you are looking for might have been removed or doesn't exist.</p>
        <Link to="/shop" className="inline-block bg-primary text-white font-semibold px-6 py-2.5 rounded-xl">
          Back to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm text-slate-400 font-medium">
        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
        <ChevronRight size={14} />
        <Link to="/shop" className="hover:text-primary transition-colors">Shop</Link>
        {product.category && (
          <>
            <ChevronRight size={14} />
            <Link to={`/shop?category=${product.category._id || product.category}`} className="hover:text-primary transition-colors">
              {product.category.name || product.category}
            </Link>
          </>
        )}
        <ChevronRight size={14} />
        <span className="text-slate-700 truncate max-w-[200px]">{product.name}</span>
      </nav>

      {/* Main Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Photo Gallery - Left */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-square rounded-3xl bg-slate-50 border border-slate-100 overflow-hidden relative shadow-xs">
            <img
              src={activeImage}
              alt={product.name}
              className="w-full h-full object-cover object-center"
            />
            {product.discountPercentage > 0 && (
              <span className="absolute top-4 left-4 bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-xs">
                -{product.discountPercentage}% OFF
              </span>
            )}
          </div>
          
          {/* Thumbnails */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(img.url)}
                  className={`relative h-20 w-20 rounded-xl overflow-hidden bg-slate-50 flex-shrink-0 border-2 transition-all ${
                    activeImage === img.url ? 'border-primary' : 'border-slate-100 hover:border-slate-300'
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Content Panel - Right */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            {product.category && (
              <span className="text-xs font-bold text-primary tracking-wider uppercase">
                {product.category.name || product.category}
              </span>
            )}
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight mt-1">{product.name}</h1>
            
            {/* Ratings & Wishlist block */}
            <div className="flex items-center justify-between gap-4 mt-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <div className="flex items-center text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      fill={i < Math.round(product.averageRating || 0) ? "currentColor" : "none"}
                      className={i < Math.round(product.averageRating || 0) ? "text-amber-400" : "text-slate-200"}
                    />
                  ))}
                </div>
                <span className="text-sm font-bold text-slate-700">{product.averageRating?.toFixed(1) || '0.0'}</span>
                <span className="text-slate-300">|</span>
                <span className="text-sm text-slate-500 font-medium">{product.reviewCount || 0} customer reviews</span>
              </div>

              {/* Wishlist toggle */}
              <button
                onClick={handleWishlistToggle}
                className={`flex items-center gap-1.5 text-xs font-bold px-4 py-2 border rounded-xl transition-all cursor-pointer ${
                  isWishlisted 
                    ? 'border-red-100 bg-red-50 text-red-500 shadow-xs' 
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-red-500'
                }`}
              >
                <Heart size={14} fill={isWishlisted ? "currentColor" : "none"} />
                <span>{isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
              </button>
            </div>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3">
            {product.discountPercentage > 0 ? (
              <>
                <span className="text-3xl font-black text-slate-900">
                  ${(product.discountedPrice || (product.price * (1 - product.discountPercentage/100))).toFixed(2)}
                </span>
                <span className="text-lg text-slate-400 line-through font-medium">
                  ${product.price.toFixed(2)}
                </span>
              </>
            ) : (
              <span className="text-3xl font-black text-slate-900">${product.price.toFixed(2)}</span>
            )}
            
            <span className={`text-xs font-bold px-3 py-1 rounded-full ml-2 ${
              product.isInStock ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
            }`}>
              {product.isInStock ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="font-bold text-slate-800 text-sm">Product Description</h3>
            <p className="text-slate-500 text-sm leading-relaxed">{product.description}</p>
          </div>

          {/* Specs / Details */}
          {product.specifications && Object.keys(product.specifications).length > 0 && (
            <div className="border border-slate-100 rounded-2xl p-4 bg-slate-50 space-y-2.5">
              <h3 className="font-bold text-slate-800 text-sm">Specifications</h3>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                {Object.entries(product.specifications).map(([key, val]) => (
                  <div key={key} className="flex flex-col">
                    <dt className="text-slate-400 font-medium capitalize">{key}</dt>
                    <dd className="text-slate-700 font-semibold mt-0.5">{String(val)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Actions */}
          {product.isInStock ? (
            <div className="flex flex-col sm:flex-row gap-4 border-t border-slate-100 pt-6">
              {/* Quantity input */}
              <div className="flex items-center border border-slate-200 rounded-2xl bg-slate-50 px-3 w-fit mx-auto sm:mx-0">
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="p-2 text-slate-500 hover:text-slate-700"
                >
                  <Minus size={16} />
                </button>
                <span className="w-12 text-center text-sm font-bold text-slate-800">{quantity}</span>
                <button
                  onClick={() => setQuantity(q => q + 1)}
                  className="p-2 text-slate-500 hover:text-slate-700"
                >
                  <Plus size={16} />
                </button>
              </div>

              {/* Add to cart */}
              <button
                onClick={handleAddToCart}
                className="flex-1 bg-slate-900 hover:bg-primary text-white font-semibold py-3.5 px-6 rounded-2xl shadow-lg shadow-slate-900/10 hover:shadow-primary/20 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingCart size={18} />
                <span>Add {quantity} to Bag</span>
              </button>
            </div>
          ) : (
            <div className="bg-slate-100 border border-slate-200 text-slate-400 rounded-2xl p-4 text-center font-semibold text-sm">
              This product is currently out of stock. We are restocking.
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <section className="border-t border-slate-100 pt-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Side: Summary & Write Review */}
        <div className="lg:col-span-4 space-y-6">
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <MessageSquare size={22} className="text-primary" />
            <span>Ratings & Reviews</span>
          </h2>
          
          {user ? (
            <form onSubmit={handleSubmitReview} className="border border-slate-100 bg-slate-50 rounded-3xl p-6 space-y-4">
              <h3 className="font-bold text-slate-800 text-sm">Submit your review</h3>
              
              {reviewMsg && (
                <p className="text-xs font-semibold text-primary">{reviewMsg}</p>
              )}

              {/* Rating selection */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Rating</label>
                <div className="flex gap-1.5 text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="focus:outline-hidden"
                    >
                      <Star size={24} fill={star <= rating ? "currentColor" : "none"} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment text */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Comment</label>
                <textarea
                  required
                  placeholder="Share your thoughts about this item..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={4}
                  className="w-full bg-white border border-slate-200 rounded-2xl p-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-primary/20"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full bg-slate-900 text-white font-semibold py-2.5 rounded-xl hover:bg-primary transition-colors flex items-center justify-center gap-2 text-sm cursor-pointer"
              >
                <span>Post Review</span>
                <Send size={14} />
              </button>
            </form>
          ) : (
            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-6 text-center space-y-3">
              <p className="text-sm text-slate-500">Only logged-in customers can submit reviews.</p>
              <Link to="/auth" className="inline-block bg-slate-800 text-white font-semibold text-xs px-4 py-2 rounded-lg">
                Log In
              </Link>
            </div>
          )}
        </div>

        {/* Right Side: Reviews lists */}
        <div className="lg:col-span-8 space-y-6">
          {reviews.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
              <p className="text-slate-400 font-medium">No reviews posted yet. Be the first to share your thoughts!</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
              {reviews.map((rev) => (
                <div key={rev._id} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-3">
                  <div className="flex justify-between items-baseline gap-4">
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">{rev.user?.name || 'Anonymous User'}</h4>
                      <div className="flex text-amber-400 mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={12}
                            fill={i < rev.rating ? "currentColor" : "none"}
                            className={i < rev.rating ? "text-amber-400" : "text-slate-200"}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {new Date(rev.createdAt || Date.now()).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-slate-500 text-sm leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Related Products Recommendations */}
      {related.length > 0 && (
        <section className="border-t border-slate-100 pt-16">
          <div className="mb-8">
            <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">You May Also Like</h2>
            <p className="text-sm text-slate-500 mt-1">Recommendations based on this specific item category.</p>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {related.map((prod) => (
              <ProductCard key={prod._id} product={prod} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
