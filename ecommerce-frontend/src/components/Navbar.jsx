import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCartWishlist } from '../context/CartWishlistContext';
import { Search, ShoppingBag, Heart, User, LogOut, Menu, X, ChevronDown, Package } from 'lucide-react';
import api from '../services/api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart, wishlist } = useCartWishlist();
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const suggestionsRef = useRef(null);
  const profileRef = useRef(null);

  // Close suggestions and dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch search suggestions
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      try {
        const res = await api.get(`/public/search/suggestions?q=${encodeURIComponent(searchQuery)}`);
        if (res.data?.success && res.data?.data) {
          // The API returns an array of suggestions or items
          setSuggestions(res.data.data.slice(0, 5));
        }
      } catch (err) {
        console.error('Error fetching suggestions:', err);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setSearchQuery(suggestion);
    navigate(`/shop?q=${encodeURIComponent(suggestion)}`);
    setShowSuggestions(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/auth');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
              <span className="bg-primary text-white p-2 rounded-lg flex items-center justify-center font-black h-9 w-9">O</span>
              <span className="font-bold text-slate-800">Om<span className="text-primary">Creations</span></span>
            </Link>
          </div>

          {/* Search Bar - Desktop */}
          <div className="hidden md:flex flex-1 max-w-md mx-8 relative" ref={suggestionsRef}>
            <form onSubmit={handleSearchSubmit} className="w-full relative">
              <input
                type="text"
                placeholder="Search products, categories..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-full py-2 pl-4 pr-10 focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm transition-all"
              />
              <button type="submit" className="absolute right-3 top-2.5 text-slate-400 hover:text-primary">
                <Search size={18} />
              </button>
            </form>

            {/* Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-100 rounded-xl shadow-lg z-50 py-2">
                {suggestions.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(item)}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-primary transition-colors flex items-center gap-2"
                  >
                    <Search size={14} className="text-slate-400" />
                    <span>{item}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Navigation Links - Desktop */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className={`text-sm font-medium transition-colors ${location.pathname === '/' ? 'text-primary' : 'text-slate-600 hover:text-primary'}`}>
              Home
            </Link>
            <Link to="/shop" className={`text-sm font-medium transition-colors ${location.pathname === '/shop' ? 'text-primary' : 'text-slate-600 hover:text-primary'}`}>
              Shop
            </Link>

            {/* Wishlist */}
            <Link to={user ? "/profile?tab=wishlist" : "/auth"} className="text-slate-600 hover:text-primary transition-colors relative">
              <Heart size={20} />
              {wishlist.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full text-[10px] font-bold h-4 w-4 flex items-center justify-center animate-pulse">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link to="/cart" className="text-slate-600 hover:text-primary transition-colors relative">
              <ShoppingBag size={20} />
              {cart.items.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-white rounded-full text-[10px] font-bold h-4 w-4 flex items-center justify-center">
                  {cart.summary?.totalItems || cart.items.length}
                </span>
              )}
            </Link>

            {/* User Dropdown */}
            <div className="relative" ref={profileRef}>
              {user ? (
                <button
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                  className="flex items-center gap-1.5 text-slate-700 hover:text-primary transition-colors font-medium text-sm focus:outline-hidden"
                >
                  <div className="h-7 w-7 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold text-xs border border-primary/20">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span>{user.name.split(' ')[0]}</span>
                  <ChevronDown size={14} className={`transform transition-transform ${isProfileDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
              ) : (
                <Link to="/auth" className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-primary transition-colors bg-slate-50 border border-slate-200 px-4 py-1.5 rounded-full">
                  <User size={16} />
                  <span>Login</span>
                </Link>
              )}

              {/* Profile Dropdown Menu */}
              {isProfileDropdownOpen && user && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-lg py-2 z-50">
                  <div className="px-4 py-2 border-b border-slate-50">
                    <p className="text-xs text-slate-400 font-medium">Logged in as</p>
                    <p className="text-sm font-semibold text-slate-800 truncate">{user.email}</p>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setIsProfileDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <User size={16} className="text-slate-400" />
                    <span>My Profile</span>
                  </Link>
                  <Link
                    to="/profile?tab=orders"
                    onClick={() => setIsProfileDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <Package size={16} className="text-slate-400" />
                    <span>My Orders</span>
                  </Link>
                  <button
                    onClick={() => {
                      setIsProfileDropdownOpen(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50/50 transition-colors text-left"
                  >
                    <LogOut size={16} />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Hamburger Menu - Mobile */}
          <div className="flex md:hidden items-center gap-4">
            {/* Cart Icon Mobile */}
            <Link to="/cart" className="text-slate-600 hover:text-primary relative">
              <ShoppingBag size={20} />
              {cart.items.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-white rounded-full text-[10px] font-bold h-4 w-4 flex items-center justify-center">
                  {cart.summary?.totalItems || cart.items.length}
                </span>
              )}
            </Link>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-slate-600 hover:text-primary focus:outline-hidden"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 pt-2 pb-4 space-y-3 shadow-inner">
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-full py-2 pl-4 pr-10 focus:outline-hidden focus:ring-2 focus:ring-primary/20 text-sm"
            />
            <button type="submit" className="absolute right-3 top-2.5 text-slate-400">
              <Search size={18} />
            </button>
          </form>

          {/* Navigation Links */}
          <div className="flex flex-col space-y-2">
            <Link
              to="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`px-3 py-2 rounded-lg text-base font-medium transition-colors ${location.pathname === '/' ? 'bg-primary/5 text-primary' : 'text-slate-700 hover:bg-slate-50 hover:text-primary'}`}
            >
              Home
            </Link>
            <Link
              to="/shop"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`px-3 py-2 rounded-lg text-base font-medium transition-colors ${location.pathname === '/shop' ? 'bg-primary/5 text-primary' : 'text-slate-700 hover:bg-slate-50 hover:text-primary'}`}
            >
              Shop
            </Link>
            <Link
              to={user ? "/profile?tab=wishlist" : "/auth"}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-primary transition-colors"
            >
              <Heart size={18} className="text-slate-400" />
              <span>Wishlist ({wishlist.length})</span>
            </Link>

            {user ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-primary transition-colors"
                >
                  <User size={18} className="text-slate-400" />
                  <span>My Profile</span>
                </Link>
                <Link
                  to="/profile?tab=orders"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-primary transition-colors"
                >
                  <Package size={18} className="text-slate-400" />
                  <span>My Orders</span>
                </Link>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-base font-medium text-red-600 hover:bg-red-50/50 transition-colors text-left"
                >
                  <LogOut size={18} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 bg-primary text-white font-semibold py-2.5 px-4 rounded-xl shadow-md shadow-primary/20 hover:bg-primary-dark transition-all text-center"
              >
                <User size={18} />
                <span>Login / Register</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
