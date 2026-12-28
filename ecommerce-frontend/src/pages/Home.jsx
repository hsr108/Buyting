import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import { ArrowRight, ShoppingBag, Award, Sparkles, RefreshCw, Send } from 'lucide-react';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          api.get('/public/products/featured?limit=8'),
          api.get('/public/categories?parentOnly=true')
        ]);
        
        if (productsRes.data?.success) {
          setFeaturedProducts(productsRes.data.data || []);
        }
        if (categoriesRes.data?.success) {
          setCategories(categoriesRes.data.data?.slice(0, 4) || []);
        }
      } catch (err) {
        console.error('Failed to fetch home details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden bg-slate-900 text-white rounded-b-[40px] md:rounded-b-[60px] py-20 lg:py-28 px-4 sm:px-6 lg:px-8">
        {/* Abstract background shapes */}
        <div className="absolute inset-0 bg-radial-at-t from-slate-800 via-slate-900 to-slate-950 opacity-90"></div>
        <div className="absolute -top-40 -right-40 h-[450px] w-[450px] bg-primary/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -left-20 h-[300px] w-[300px] bg-amber-500/10 rounded-full blur-3xl"></div>
        
        <div className="relative max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-xs font-semibold text-primary backdrop-blur-xs">
              <Sparkles size={12} />
              <span>Explore New Arrivals</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight sm:leading-none">
              Premium Handcrafted <br />
              <span className="bg-gradient-to-r from-primary to-amber-400 bg-clip-text text-transparent">
                Lifestyle Merchandise
              </span>
            </h1>
            
            <p className="text-base sm:text-lg text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed font-light">
              Explore customizable accessories, bespoke designs, and high-quality items engineered to stand out. Shipped nationwide with complete tracking.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4 pt-4">
              <Link
                to="/shop"
                className="inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold py-3.5 px-8 rounded-2xl shadow-lg shadow-primary/30 hover:bg-primary-dark hover:scale-105 active:scale-95 transition-all text-sm"
              >
                <span>Shop Collections</span>
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/shop?sort=popularity"
                className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/10 font-semibold py-3.5 px-8 rounded-2xl backdrop-blur-xs transition-all text-sm"
              >
                <span>Trending Now</span>
                <ShoppingBag size={18} />
              </Link>
            </div>
          </div>

          {/* Hero Right Graphic */}
          <div className="lg:col-span-5 hidden lg:block relative">
            <div className="relative mx-auto w-72 h-72 sm:w-96 sm:h-96 rounded-3xl overflow-hidden bg-gradient-to-tr from-primary/10 to-primary/40 border border-white/10 shadow-2xl p-4 flex items-center justify-center backdrop-blur-md">
              <div className="absolute inset-0 bg-grid-slate-100/5 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]"></div>
              <ShoppingBag size={144} className="text-white/80 drop-shadow-2xl animate-bounce" />
            </div>
            {/* Float badge */}
            <div className="absolute -bottom-4 -left-4 bg-white text-slate-800 px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2 border border-slate-100">
              <Award className="text-primary" size={24} />
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Top Rated</p>
                <p className="text-sm font-extrabold">Om Creations</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-baseline mb-8 gap-2">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">Shop by Category</h2>
            <p className="text-sm text-slate-500 mt-1">Discover customized collections curated for your taste.</p>
          </div>
          <Link to="/shop" className="text-sm font-bold text-primary hover:underline flex items-center gap-1 group">
            <span>View All Products</span>
            <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-48">
            <RefreshCw className="animate-spin text-primary" size={32} />
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <p className="text-slate-500 font-medium">No categories available at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/shop?category=${cat._id}`}
                className="group relative h-40 sm:h-48 rounded-2xl overflow-hidden bg-slate-900 flex items-end p-6 border border-slate-800"
              >
                {/* Fallback pattern or image if categories have them */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-transparent group-hover:scale-105 transition-transform duration-500"></div>
                <div className="relative z-10 space-y-1">
                  <h3 className="font-extrabold text-white text-base sm:text-lg tracking-tight group-hover:text-primary transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-400">Explore Catalog</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-baseline mb-8 gap-2">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">Featured Products</h2>
            <p className="text-sm text-slate-500 mt-1">Our customer-favorite picks and signature releases.</p>
          </div>
          <Link to="/shop?sort=popularity" className="text-sm font-bold text-primary hover:underline flex items-center gap-1 group">
            <span>See Best Sellers</span>
            <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <RefreshCw className="animate-spin text-primary" size={32} />
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="text-center py-16 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
            <p className="text-slate-500 font-medium">Check back soon! We are replenishing our inventory.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {featuredProducts.map((prod) => (
              <ProductCard key={prod._id} product={prod} />
            ))}
          </div>
        )}
      </section>

      {/* Newsletter signup banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-slate-900 overflow-hidden px-6 py-12 sm:px-12 sm:py-16 text-center shadow-xl border border-slate-800">
          <div className="absolute -top-24 -left-24 h-48 w-48 bg-primary/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-24 -right-24 h-48 w-48 bg-amber-500/20 rounded-full blur-3xl"></div>
          
          <div className="relative max-w-2xl mx-auto space-y-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Stay updated with fresh arrivals</h2>
            <p className="text-sm sm:text-base text-slate-400">
              Join the Om Creations community. Subscribe to get early notices on product drops, custom designs, and exclusive discounts.
            </p>
            <form onSubmit={(e) => { e.preventDefault(); alert('Subscribed!'); }} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                required
                placeholder="Enter your email"
                className="flex-1 bg-white/10 border border-white/10 text-white rounded-2xl px-4 py-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-primary/40 focus:border-primary placeholder:text-slate-500"
              />
              <button
                type="submit"
                className="bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
              >
                <span>Subscribe</span>
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
