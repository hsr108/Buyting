import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import { Search, SlidersHorizontal, RefreshCw, X, Filter, ChevronLeft, ChevronRight } from 'lucide-react';

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // States
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Pagination states
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    pages: 1,
    total: 0
  });

  // Filter states (initialized from URL if present)
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStock, setInStock] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [sortOrder, setSortOrder] = useState('desc');

  // Load URL queries on load/change
  useEffect(() => {
    const q = searchParams.get('q');
    const cat = searchParams.get('category');
    if (q !== null) setSearchQuery(q);
    if (cat !== null) setSelectedCategory(cat);
  }, [searchParams]);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/public/categories');
        if (res.data?.success) {
          setCategories(res.data.data || []);
        }
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    };
    fetchCategories();
  }, []);

  // Fetch products
  const fetchProducts = async (page = 1) => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 12,
        sort: sortBy,
        order: sortOrder,
      };

      if (searchQuery) params.search = searchQuery;
      if (selectedCategory) params.category = selectedCategory;
      if (minPrice) params.minPrice = Number(minPrice);
      if (maxPrice) params.maxPrice = Number(maxPrice);
      if (inStock) params.inStock = true;

      const res = await api.get('/public/products', { params });
      
      if (res.data?.success && res.data?.data) {
        setProducts(res.data.data.products || []);
        setPagination(res.data.data.pagination || { page: 1, limit: 12, pages: 1, total: 0 });
      }
    } catch (err) {
      console.error('Failed to load products:', err);
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch products when filters modify
  useEffect(() => {
    fetchProducts(1);
  }, [selectedCategory, minPrice, maxPrice, inStock, sortBy, sortOrder, searchQuery]);

  const handleClearFilters = () => {
    setSelectedCategory('');
    setMinPrice('');
    setMaxPrice('');
    setInStock(false);
    setSearchQuery('');
    setSortBy('newest');
    setSortOrder('desc');
    setSearchParams({});
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      fetchProducts(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSortChange = (e) => {
    const value = e.target.value;
    setSortBy(value);
    if (value === 'price-asc') {
      setSortBy('price');
      setSortOrder('asc');
    } else if (value === 'price-desc') {
      setSortBy('price');
      setSortOrder('desc');
    } else {
      setSortOrder('desc');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Shop Catalog</h1>
          <p className="text-sm text-slate-500 mt-1">
            Showing {products.length} of {pagination.total} products
          </p>
        </div>

        {/* Sort & Filter controls */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={() => setShowMobileFilters(true)}
            className="flex md:hidden items-center justify-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 flex-1 cursor-pointer"
          >
            <Filter size={16} />
            <span>Filters</span>
          </button>
          
          <select
            onChange={handleSortChange}
            value={sortBy === 'price' ? `price-${sortOrder}` : sortBy}
            className="bg-white border border-slate-200 rounded-xl py-2 px-4 text-sm text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-primary/20 w-full md:w-48 cursor-pointer font-medium"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Sort: Customer Rating</option>
            <option value="popularity">Sort: Popularity</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block bg-white border border-slate-100 rounded-3xl p-6 space-y-8 sticky top-24 shadow-xs">
          <div className="flex justify-between items-center border-b border-slate-50 pb-4">
            <h3 className="font-extrabold text-slate-800 text-base">Filters</h3>
            <button
              onClick={handleClearFilters}
              className="text-xs font-bold text-primary hover:underline cursor-pointer"
            >
              Clear All
            </button>
          </div>

          {/* Categories */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Categories</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              <button
                onClick={() => setSelectedCategory('')}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors ${!selectedCategory ? 'bg-primary/10 text-primary font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                All Products
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => setSelectedCategory(cat._id)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors truncate ${selectedCategory === cat._id ? 'bg-primary/10 text-primary font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Price Range ($)</h4>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-hidden"
              />
              <span className="text-slate-400">-</span>
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-hidden"
              />
            </div>
          </div>

          {/* Availability */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Stock Status</h4>
            <label className="flex items-center gap-2.5 text-sm text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
                className="rounded-sm border-slate-300 text-primary focus:ring-primary/20 accent-primary h-4 w-4"
              />
              <span>In Stock Only</span>
            </label>
          </div>
        </aside>

        {/* Products Grid & Results */}
        <div className="lg:col-span-3 space-y-10">
          {searchQuery && (
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-2xl px-4 py-2.5 w-fit text-sm text-slate-600">
              <span>Search results for: <strong>"{searchQuery}"</strong></span>
              <button onClick={() => setSearchQuery('')} className="p-0.5 hover:bg-slate-200 rounded-full">
                <X size={14} />
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex justify-center items-center h-96">
              <RefreshCw className="animate-spin text-primary" size={36} />
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-24 bg-white border border-slate-100 rounded-3xl">
              <p className="text-slate-500 font-semibold text-lg">No products found</p>
              <p className="text-slate-400 text-sm mt-1">Try adjusting your filters or search terms.</p>
              <button
                onClick={handleClearFilters}
                className="mt-6 bg-slate-900 text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:bg-primary transition-colors cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="flex justify-center items-center gap-2 border-t border-slate-100 pt-8">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-transparent disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  {[...Array(pagination.pages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => handlePageChange(i + 1)}
                      className={`h-9 w-9 rounded-xl text-sm font-semibold transition-all ${
                        pagination.page === i + 1
                          ? 'bg-primary text-white shadow-md shadow-primary/20'
                          : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.pages}
                    className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-transparent disabled:cursor-not-allowed"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Drawer Slide-out Filter Panel */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs" onClick={() => setShowMobileFilters(false)}></div>
          <div className="relative w-80 max-w-full bg-white h-full shadow-2xl p-6 flex flex-col justify-between animate-slide-left z-10">
            <div className="space-y-6 overflow-y-auto flex-1 pb-6 pr-1">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <h3 className="font-extrabold text-slate-800 text-lg">Filters</h3>
                <button onClick={() => setShowMobileFilters(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={20} />
                </button>
              </div>

              {/* Categories */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Categories</h4>
                <div className="space-y-1.5 flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedCategory('')}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${!selectedCategory ? 'bg-primary text-white shadow-xs' : 'bg-slate-100 text-slate-600'}`}
                  >
                    All Products
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat._id}
                      onClick={() => setSelectedCategory(cat._id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${selectedCategory === cat._id ? 'bg-primary text-white shadow-xs' : 'bg-slate-100 text-slate-600'}`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Price Range ($)</h4>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-hidden"
                  />
                  <span className="text-slate-400">-</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Availability */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Stock Status</h4>
                <label className="flex items-center gap-2.5 text-sm text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStock}
                    onChange={(e) => setInStock(e.target.checked)}
                    className="rounded-sm border-slate-300 text-primary accent-primary h-4 w-4"
                  />
                  <span>In Stock Only</span>
                </label>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 flex gap-4">
              <button
                onClick={() => {
                  handleClearFilters();
                  setShowMobileFilters(false);
                }}
                className="w-1/2 border border-slate-200 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Clear All
              </button>
              <button
                onClick={() => setShowMobileFilters(false)}
                className="w-1/2 bg-slate-900 py-3 rounded-xl text-sm font-semibold text-white hover:bg-primary transition-colors"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
