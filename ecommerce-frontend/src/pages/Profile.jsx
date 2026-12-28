import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCartWishlist } from '../context/CartWishlistContext';
import api from '../services/api';
import Orders from './Orders';
import { User, MapPin, Heart, Package, ShieldCheck, Lock, Edit2, Plus, Trash2, ShoppingCart, RefreshCw } from 'lucide-react';

export default function Profile() {
  const { user, refreshUserProfile } = useAuth();
  const { wishlist, toggleWishlist, addToCart } = useCartWishlist();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      navigate('/auth');
    }
  }, [user, navigate]);

  // Tab State (synced with URL tab parameter if present)
  const currentTab = searchParams.get('tab') || 'profile';
  const setActiveTab = (tabName) => {
    setSearchParams({ tab: tabName });
  };

  // Profile Edit States
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || ''
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  // Password Change States
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: ''
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  // Address states
  const [addresses, setAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressData, setAddressData] = useState({
    label: 'Home',
    street: '',
    city: '',
    state: '',
    country: 'India',
    postalCode: '',
    isDefault: false
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        phone: user.phone || ''
      });
      fetchAddresses();
    }
  }, [user]);

  const fetchAddresses = async () => {
    setAddressesLoading(true);
    try {
      const res = await api.get('/user/addresses');
      if (res.data?.success) {
        setAddresses(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to load addresses:', err);
    } finally {
      setAddressesLoading(false);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileError('');
    setProfileSuccess('');

    try {
      const res = await api.put('/user/profile', profileData);
      if (res.data?.success) {
        setProfileSuccess('Profile updated successfully.');
        await refreshUserProfile();
      }
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordLoading(true);
    setPasswordError('');
    setPasswordSuccess('');

    try {
      const res = await api.patch('/user/change-password', passwordData);
      if (res.data?.success) {
        setPasswordSuccess('Password updated successfully.');
        setPasswordData({ currentPassword: '', newPassword: '' });
      }
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Failed to change password. Make sure new password contains uppercase, number and symbol.');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    setAddressesLoading(true);
    try {
      if (editingAddressId) {
        // Edit address
        const res = await api.put(`/user/addresses/${editingAddressId}`, addressData);
        if (res.data?.success) {
          setShowAddressForm(false);
          setEditingAddressId(null);
          await fetchAddresses();
        }
      } else {
        // Add new address
        const res = await api.post('/user/addresses', addressData);
        if (res.data?.success) {
          setShowAddressForm(false);
          await fetchAddresses();
        }
      }
      // Reset form
      setAddressData({
        label: 'Home',
        street: '',
        city: '',
        state: '',
        country: 'India',
        postalCode: '',
        isDefault: false
      });
    } catch (err) {
      alert(err.response?.data?.message || 'Address save failed');
    } finally {
      setAddressesLoading(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    if (!window.confirm('Are you sure you want to delete this address?')) return;
    setAddressesLoading(true);
    try {
      const res = await api.delete(`/user/addresses/${addressId}`);
      if (res.data?.success) {
        await fetchAddresses();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete address');
    } finally {
      setAddressesLoading(false);
    }
  };

  const handleSetDefaultAddress = async (addressId) => {
    setAddressesLoading(true);
    try {
      const res = await api.patch(`/user/addresses/${addressId}/default`);
      if (res.data?.success) {
        await fetchAddresses();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to set default address');
    } finally {
      setAddressesLoading(false);
    }
  };

  const handleEditAddressClick = (addr) => {
    setEditingAddressId(addr._id);
    setAddressData({
      label: addr.label,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      country: addr.country,
      postalCode: addr.postalCode,
      isDefault: addr.isDefault
    });
    setShowAddressForm(true);
  };

  const handleMoveToCart = async (productId) => {
    const res = await addToCart(productId, 1);
    if (res.success) {
      await toggleWishlist(productId);
      alert('Item moved to bag successfully!');
    } else {
      alert(res.error || 'Failed to move item to bag');
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Vertical tab list */}
        <aside className="lg:col-span-3 bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-50">
            <div className="h-12 w-12 rounded-2xl bg-primary text-white flex items-center justify-center font-bold text-lg shadow-md shadow-primary/20">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="space-y-0.5">
              <h2 className="font-extrabold text-slate-800 text-sm truncate max-w-[150px]">{user.name}</h2>
              <p className="text-xs text-slate-400 font-semibold truncate max-w-[150px]">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-col gap-1 text-sm font-semibold">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-left transition-all ${
                currentTab === 'profile' ? 'bg-primary text-white shadow-md shadow-primary/10' : 'text-slate-600 hover:bg-slate-50 hover:text-primary'
              }`}
            >
              <User size={16} />
              <span>Personal Profile</span>
            </button>
            <button
              onClick={() => setActiveTab('addresses')}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-left transition-all ${
                currentTab === 'addresses' ? 'bg-primary text-white shadow-md shadow-primary/10' : 'text-slate-600 hover:bg-slate-50 hover:text-primary'
              }`}
            >
              <MapPin size={16} />
              <span>Address Book</span>
            </button>
            <button
              onClick={() => setActiveTab('wishlist')}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-left transition-all ${
                currentTab === 'wishlist' ? 'bg-primary text-white shadow-md shadow-primary/10' : 'text-slate-600 hover:bg-slate-50 hover:text-primary'
              }`}
            >
              <Heart size={16} />
              <span>My Wishlist ({wishlist.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-left transition-all ${
                currentTab === 'orders' ? 'bg-primary text-white shadow-md shadow-primary/10' : 'text-slate-600 hover:bg-slate-50 hover:text-primary'
              }`}
            >
              <Package size={16} />
              <span>Order Tracking</span>
            </button>
          </div>
        </aside>

        {/* Right Column: Tab View Contents */}
        <main className="lg:col-span-9 bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-xs">
          
          {/* 1. Profile Details tab */}
          {currentTab === 'profile' && (
            <div className="space-y-12">
              {/* Profile info form */}
              <div className="space-y-6">
                <h2 className="text-xl font-extrabold text-slate-800 flex items-center gap-2">
                  <User size={20} className="text-primary" />
                  <span>Update Profile Info</span>
                </h2>
                
                {profileError && <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl text-xs">{profileError}</div>}
                {profileSuccess && <div className="bg-emerald-50 border border-emerald-100 text-emerald-600 p-4 rounded-xl text-xs">{profileSuccess}</div>}

                <form onSubmit={handleProfileSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Full Name</label>
                    <input
                      type="text"
                      required
                      value={profileData.name}
                      onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Phone Number</label>
                    <input
                      type="text"
                      placeholder="10-digit number"
                      pattern="^[0-9]{10}$"
                      value={profileData.phone}
                      onChange={(e) => setProfileData(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-hidden"
                    />
                  </div>
                  <div className="sm:col-span-2 pt-2">
                    <button
                      type="submit"
                      disabled={profileLoading}
                      className="bg-slate-900 hover:bg-primary text-white font-semibold text-xs px-6 py-2.5 rounded-xl transition-all cursor-pointer"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>

              {/* Password update form */}
              <div className="space-y-6 pt-8 border-t border-slate-100">
                <h2 className="text-xl font-extrabold text-slate-800 flex items-center gap-2">
                  <Lock size={20} className="text-primary" />
                  <span>Update Password</span>
                </h2>

                {passwordError && <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl text-xs leading-relaxed">{passwordError}</div>}
                {passwordSuccess && <div className="bg-emerald-50 border border-emerald-100 text-emerald-600 p-4 rounded-xl text-xs">{passwordSuccess}</div>}

                <form onSubmit={handlePasswordSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Current Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">New Password</label>
                    <input
                      type="password"
                      required
                      placeholder="Min 8 chars, 1 uppercase, 1 symbol"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden"
                    />
                  </div>
                  <div className="sm:col-span-2 pt-2">
                    <button
                      type="submit"
                      disabled={passwordLoading}
                      className="bg-slate-900 hover:bg-primary text-white font-semibold text-xs px-6 py-2.5 rounded-xl transition-all cursor-pointer"
                    >
                      Change Password
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* 2. Address Book tab */}
          {currentTab === 'addresses' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-slate-50 pb-4">
                <h2 className="text-xl font-extrabold text-slate-800 flex items-center gap-2">
                  <MapPin size={20} className="text-primary" />
                  <span>Address Book</span>
                </h2>
                <button
                  onClick={() => {
                    setEditingAddressId(null);
                    setAddressData({
                      label: 'Home',
                      street: '',
                      city: '',
                      state: '',
                      country: 'India',
                      postalCode: '',
                      isDefault: false
                    });
                    setShowAddressForm(!showAddressForm);
                  }}
                  className="text-xs font-bold text-primary hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Add Address</span>
                </button>
              </div>

              {/* Add/Edit Address Form */}
              {showAddressForm && (
                <form onSubmit={handleAddressSubmit} className="border border-slate-100 rounded-2xl p-6 bg-slate-50 space-y-4">
                  <h3 className="font-bold text-sm text-slate-700">
                    {editingAddressId ? 'Edit Address Details' : 'Add New Address'}
                  </h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Label (e.g. Home, Office)</label>
                      <input
                        type="text"
                        required
                        name="label"
                        value={addressData.label}
                        onChange={(e) => setAddressData(prev => ({ ...prev, label: e.target.value }))}
                        className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Street Address</label>
                      <input
                        type="text"
                        required
                        name="street"
                        value={addressData.street}
                        onChange={(e) => setAddressData(prev => ({ ...prev, street: e.target.value }))}
                        className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">City</label>
                      <input
                        type="text"
                        required
                        name="city"
                        value={addressData.city}
                        onChange={(e) => setAddressData(prev => ({ ...prev, city: e.target.value }))}
                        className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">State</label>
                      <input
                        type="text"
                        required
                        name="state"
                        value={addressData.state}
                        onChange={(e) => setAddressData(prev => ({ ...prev, state: e.target.value }))}
                        className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Postal Code</label>
                      <input
                        type="text"
                        required
                        name="postalCode"
                        pattern="^[0-9]{6}$"
                        value={addressData.postalCode}
                        onChange={(e) => setAddressData(prev => ({ ...prev, postalCode: e.target.value }))}
                        className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Country</label>
                      <input
                        type="text"
                        required
                        name="country"
                        value={addressData.country}
                        onChange={(e) => setAddressData(prev => ({ ...prev, country: e.target.value }))}
                        className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={addressData.isDefault}
                        onChange={(e) => setAddressData(prev => ({ ...prev, isDefault: e.target.checked }))}
                        className="rounded-sm text-primary accent-primary h-3.5 w-3.5"
                      />
                      <span>Set as default address</span>
                    </label>
                    
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddressForm(false)}
                        className="border border-slate-200 text-slate-500 rounded-lg px-3 py-1.5 text-xs hover:bg-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-slate-900 text-white rounded-lg px-4 py-1.5 text-xs hover:bg-primary font-semibold"
                      >
                        Save Address
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* Addresses display */}
              {addressesLoading ? (
                <div className="flex justify-center py-6">
                  <RefreshCw className="animate-spin text-primary" size={24} />
                </div>
              ) : addresses.length === 0 ? (
                <p className="text-slate-400 text-xs py-4">No addresses saved. Tap "Add Address" above to save one.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <div key={addr._id} className="relative p-4 border border-slate-100 rounded-2xl flex flex-col gap-1 shadow-xs bg-slate-50/30">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-slate-800 text-[10px] tracking-wide uppercase px-2.5 py-0.5 bg-slate-100 rounded-full">{addr.label}</span>
                        {addr.isDefault && (
                          <span className="text-[10px] text-primary font-extrabold tracking-wide uppercase">Default</span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-slate-700 leading-tight">{addr.street}</p>
                      <p className="text-xs text-slate-500">{addr.city}, {addr.state} - {addr.postalCode}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">{addr.country}</p>

                      <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 mt-2 text-xs font-semibold text-slate-400">
                        {!addr.isDefault && (
                          <button
                            onClick={() => handleSetDefaultAddress(addr._id)}
                            className="hover:text-primary transition-colors cursor-pointer"
                          >
                            Set Default
                          </button>
                        )}
                        <button
                          onClick={() => handleEditAddressClick(addr)}
                          className="hover:text-primary transition-colors cursor-pointer flex items-center gap-0.5"
                        >
                          <Edit2 size={10} />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleDeleteAddress(addr._id)}
                          className="hover:text-red-500 transition-colors cursor-pointer flex items-center gap-0.5"
                        >
                          <Trash2 size={10} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 3. Wishlist tab */}
          {currentTab === 'wishlist' && (
            <div className="space-y-6">
              <h2 className="text-xl font-extrabold text-slate-800 border-b border-slate-50 pb-4 flex items-center gap-2">
                <Heart size={20} className="text-primary" fill="currentColor" />
                <span>My Wishlist</span>
              </h2>

              {wishlist.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <p className="text-slate-500 font-semibold text-sm">Your wishlist is empty</p>
                  <p className="text-slate-400 text-xs mt-1">Tap the heart on products you love to save them here.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {wishlist.map((item) => {
                    const product = item.product || item;
                    if (!product) return null;
                    const id = product._id || product.id;

                    const displayImage = product.images?.find(img => img.isFeatured)?.url 
                      || product.images?.[0]?.url 
                      || 'https://via.placeholder.com/150?text=No+Image';

                    return (
                      <div key={item._id || id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 first:pt-0 last:pb-0 gap-4">
                        <div className="flex items-center gap-4">
                          <Link to={`/products/${id}`} className="h-16 w-16 bg-slate-50 border border-slate-100 rounded-xl overflow-hidden flex-shrink-0">
                            <img src={displayImage} alt={product.name} className="w-full h-full object-cover" />
                          </Link>
                          <div>
                            <Link to={`/products/${id}`} className="font-semibold text-slate-800 text-sm hover:text-primary transition-colors line-clamp-1">
                              {product.name}
                            </Link>
                            <p className="text-xs font-bold text-slate-800 mt-0.5">${product.price?.toFixed(2)}</p>
                          </div>
                        </div>

                        <div className="flex gap-2 w-full sm:w-auto">
                          <button
                            onClick={() => handleMoveToCart(id)}
                            className="flex-1 sm:flex-initial bg-slate-900 hover:bg-primary text-white font-semibold text-xs py-2 px-4 rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-colors"
                          >
                            <ShoppingCart size={12} />
                            <span>Add to Bag</span>
                          </button>
                          
                          <button
                            onClick={() => toggleWishlist(id)}
                            className="p-2 border border-slate-200 hover:border-red-200 text-slate-400 hover:text-red-500 rounded-xl cursor-pointer transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 4. Orders History tab */}
          {currentTab === 'orders' && (
            <Orders />
          )}

        </main>
      </div>
    </div>
  );
}
