import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCartWishlist } from '../context/CartWishlistContext';
import api from '../services/api';
import { MapPin, Plus, ShieldCheck, CreditCard, ChevronRight, CheckCircle2, RefreshCw } from 'lucide-react';

export default function Checkout() {
  const { user } = useAuth();
  const { cart, clearCart } = useCartWishlist();
  const navigate = useNavigate();

  // Redirect if not authenticated or cart is empty
  useEffect(() => {
    if (!user) {
      navigate('/auth');
    } else if (cart.items.length === 0) {
      navigate('/cart');
    }
  }, [user, cart.items, navigate]);

  // States
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' | 'credit_card' | 'cash_on_delivery'
  const [paymentData, setPaymentData] = useState({
    upiId: '',
    cardNumber: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: ''
  });
  
  // New Address Form States
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    street: '',
    city: '',
    state: '',
    country: 'India',
    postalCode: '',
    isDefault: false
  });

  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(null);

  // Fetch addresses on load
  const fetchAddresses = async () => {
    setLoadingAddresses(true);
    try {
      const res = await api.get('/user/addresses');
      if (res.data?.success && res.data?.data) {
        setAddresses(res.data.data || []);
        // Select default address if exists
        const defaultAddr = res.data.data.find(addr => addr.isDefault);
        if (defaultAddr) {
          setSelectedAddressId(defaultAddr._id);
        } else if (res.data.data.length > 0) {
          setSelectedAddressId(res.data.data[0]._id);
        }
      }
    } catch (err) {
      console.error('Failed to load addresses:', err);
    } finally {
      setLoadingAddresses(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchAddresses();
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPaymentData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddressInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewAddress(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    try {
      const res = await api.post('/user/addresses', newAddress);
      if (res.data?.success) {
        setShowAddAddress(false);
        // Reset form
        setNewAddress({
          label: 'Home',
          street: '',
          city: '',
          state: '',
          country: 'India',
          postalCode: '',
          isDefault: false
        });
        await fetchAddresses();
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to add address');
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!selectedAddressId) {
      setErrorMessage('Please select a shipping address');
      return;
    }

    // Custom COD validation: COD pincode must be 712248
    const chosenAddress = addresses.find(addr => addr._id === selectedAddressId);
    if (paymentMethod === 'cash_on_delivery' && chosenAddress?.postalCode !== '712248') {
      setErrorMessage('Cash on Delivery (COD) is only available for pincode 712248.');
      return;
    }

    setErrorMessage('');
    setPlacingOrder(true);

    try {
      const payload = {
        shippingAddressId: selectedAddressId,
        paymentMethod,
        paymentData: paymentMethod === 'cash_on_delivery' ? undefined : paymentData
      };

      const res = await api.post('/user/orders', payload);
      
      if (res.data?.success && res.data?.data) {
        setOrderSuccess(res.data.data);
        await clearCart();
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Order placement failed. Check payment parameters.');
    } finally {
      setPlacingOrder(false);
    }
  };

  // Pricing calculations
  const subtotal = cart.items.reduce((acc, item) => {
    const price = item.product?.discountedPrice || item.product?.price || 0;
    return acc + (price * item.quantity);
  }, 0);
  
  const shipping = subtotal > 100 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  if (orderSuccess) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-6">
        <div className="inline-flex p-4 bg-emerald-50 text-emerald-500 rounded-full border border-emerald-100 shadow-md animate-bounce">
          <CheckCircle2 size={48} />
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Order Confirmed!</h1>
          <p className="text-sm text-slate-500">
            Thank you for shopping at Om Creations. Your order has been placed successfully.
          </p>
          <div className="bg-slate-50 rounded-2xl p-4 text-xs font-semibold text-slate-600 border border-slate-100 max-w-xs mx-auto mt-4">
            Order Number: {orderSuccess.orderNumber || orderSuccess._id}
          </div>
        </div>
        <div className="flex flex-col gap-2 pt-4">
          <Link
            to="/profile?tab=orders"
            className="bg-slate-900 text-white font-semibold py-3 px-6 rounded-2xl hover:bg-primary transition-colors text-sm"
          >
            Track Order
          </Link>
          <Link
            to="/shop"
            className="text-sm font-semibold text-slate-500 hover:text-primary transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Checkout header */}
      <div className="border-b border-slate-100 pb-6 flex items-center gap-2">
        <Link to="/cart" className="text-sm font-bold text-slate-400 hover:text-primary transition-colors">Bag</Link>
        <ChevronRight size={14} className="text-slate-300" />
        <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Checkout</h1>
      </div>

      {errorMessage && (
        <div className="bg-red-50 border border-red-100 text-red-600 rounded-2xl p-4 text-sm font-medium">
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Address and Payment */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Shipping Address Selection */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-6">
            <div className="flex justify-between items-center border-b border-slate-50 pb-4">
              <h2 className="font-extrabold text-slate-800 text-lg flex items-center gap-2">
                <MapPin size={20} className="text-primary" />
                <span>Shipping Address</span>
              </h2>
              <button
                onClick={() => setShowAddAddress(!showAddAddress)}
                className="text-xs font-bold text-primary hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Plus size={14} />
                <span>New Address</span>
              </button>
            </div>

            {/* Inline Add Address Form */}
            {showAddAddress && (
              <form onSubmit={handleAddAddress} className="border border-slate-100 rounded-2xl p-4 bg-slate-50 space-y-4">
                <h3 className="font-bold text-sm text-slate-700">Add New Shipping Address</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Label (e.g. Home, Work)</label>
                    <input
                      type="text"
                      required
                      name="label"
                      value={newAddress.label}
                      onChange={handleAddressInputChange}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Street Address</label>
                    <input
                      type="text"
                      required
                      name="street"
                      value={newAddress.street}
                      onChange={handleAddressInputChange}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">City</label>
                    <input
                      type="text"
                      required
                      name="city"
                      value={newAddress.city}
                      onChange={handleAddressInputChange}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">State</label>
                    <input
                      type="text"
                      required
                      name="state"
                      value={newAddress.state}
                      onChange={handleAddressInputChange}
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
                      placeholder="6-digit code"
                      value={newAddress.postalCode}
                      onChange={handleAddressInputChange}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Country</label>
                    <input
                      type="text"
                      required
                      name="country"
                      value={newAddress.country}
                      onChange={handleAddressInputChange}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      name="isDefault"
                      checked={newAddress.isDefault}
                      onChange={handleAddressInputChange}
                      className="rounded-sm text-primary accent-primary h-3.5 w-3.5"
                    />
                    <span>Set as default address</span>
                  </label>
                  
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddAddress(false)}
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

            {/* Addresses List */}
            {loadingAddresses ? (
              <div className="flex justify-center py-4">
                <RefreshCw className="animate-spin text-primary" size={24} />
              </div>
            ) : addresses.length === 0 ? (
              <p className="text-sm text-slate-400 py-2">No addresses saved. Please add a shipping address above.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <label
                    key={addr._id}
                    className={`relative p-4 border-2 rounded-2xl flex flex-col gap-1 cursor-pointer transition-all ${
                      selectedAddressId === addr._id
                        ? 'border-primary bg-primary/5 shadow-xs'
                        : 'border-slate-100 bg-white hover:border-slate-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="selectedAddress"
                      value={addr._id}
                      checked={selectedAddressId === addr._id}
                      onChange={() => setSelectedAddressId(addr._id)}
                      className="sr-only"
                    />
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-slate-800 text-xs tracking-wide uppercase px-2.5 py-0.5 bg-slate-100 rounded-full">{addr.label}</span>
                      {addr.isDefault && (
                        <span className="text-[10px] text-primary font-extrabold tracking-wide uppercase">Default</span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-slate-700 leading-tight">{addr.street}</p>
                    <p className="text-xs text-slate-500">{addr.city}, {addr.state} - {addr.postalCode}</p>
                    <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase">{addr.country}</p>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Payment Method Selector */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-6">
            <h2 className="font-extrabold text-slate-800 text-lg border-b border-slate-50 pb-4 flex items-center gap-2">
              <CreditCard size={20} className="text-primary" />
              <span>Payment Method</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* UPI */}
              <label className={`p-4 border-2 rounded-2xl flex flex-col gap-1 cursor-pointer transition-all text-center items-center justify-center ${
                paymentMethod === 'upi' ? 'border-primary bg-primary/5' : 'border-slate-100 hover:border-slate-200'
              }`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="upi"
                  checked={paymentMethod === 'upi'}
                  onChange={() => setPaymentMethod('upi')}
                  className="sr-only"
                />
                <span className="font-bold text-slate-800 text-sm">UPI Transfer</span>
              </label>

              {/* Card */}
              <label className={`p-4 border-2 rounded-2xl flex flex-col gap-1 cursor-pointer transition-all text-center items-center justify-center ${
                paymentMethod === 'credit_card' ? 'border-primary bg-primary/5' : 'border-slate-100 hover:border-slate-200'
              }`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="credit_card"
                  checked={paymentMethod === 'credit_card'}
                  onChange={() => setPaymentMethod('credit_card')}
                  className="sr-only"
                />
                <span className="font-bold text-slate-800 text-sm">Credit / Debit Card</span>
              </label>

              {/* COD */}
              <label className={`p-4 border-2 rounded-2xl flex flex-col gap-1 cursor-pointer transition-all text-center items-center justify-center ${
                paymentMethod === 'cash_on_delivery' ? 'border-primary bg-primary/5' : 'border-slate-100 hover:border-slate-200'
              }`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cash_on_delivery"
                  checked={paymentMethod === 'cash_on_delivery'}
                  onChange={() => setPaymentMethod('cash_on_delivery')}
                  className="sr-only"
                />
                <span className="font-bold text-slate-800 text-sm">Cash on Delivery</span>
              </label>
            </div>

            {/* Payment Details Input */}
            {paymentMethod === 'upi' && (
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 space-y-3">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">UPI ID</label>
                <input
                  type="text"
                  required
                  name="upiId"
                  placeholder="username@bank"
                  value={paymentData.upiId}
                  onChange={handleInputChange}
                  className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-hidden"
                />
              </div>
            )}

            {paymentMethod === 'credit_card' && (
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Card Number</label>
                  <input
                    type="text"
                    required
                    name="cardNumber"
                    placeholder="1234 5678 1234 5678"
                    value={paymentData.cardNumber}
                    onChange={handleInputChange}
                    className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-hidden"
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Expiry Month</label>
                    <input
                      type="text"
                      required
                      name="expiryMonth"
                      placeholder="MM"
                      maxLength={2}
                      value={paymentData.expiryMonth}
                      onChange={handleInputChange}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-hidden text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Expiry Year</label>
                    <input
                      type="text"
                      required
                      name="expiryYear"
                      placeholder="YY"
                      maxLength={2}
                      value={paymentData.expiryYear}
                      onChange={handleInputChange}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-hidden text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">CVV</label>
                    <input
                      type="password"
                      required
                      name="cvv"
                      placeholder="•••"
                      maxLength={3}
                      value={paymentData.cvv}
                      onChange={handleInputChange}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-hidden text-center"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'cash_on_delivery' && (
              <div className="bg-amber-50 border border-amber-100 text-amber-800 text-xs rounded-2xl p-4 leading-relaxed font-semibold">
                Cash on Delivery is only supported for pin code 712248. If your selected shipping address lies outside this pincode, order creation will error.
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Checkout Order Summary */}
        <div className="lg:col-span-4 bg-white border border-slate-100 rounded-3xl p-6 space-y-6 shadow-xs sticky top-24">
          <h2 className="font-extrabold text-slate-800 text-lg border-b border-slate-50 pb-4">Bag Summary</h2>

          {/* Mini Items List */}
          <div className="divide-y divide-slate-50 max-h-48 overflow-y-auto pr-1">
            {cart.items.map((item) => (
              <div key={item._id} className="flex justify-between items-center py-3 text-xs">
                <span className="text-slate-600 font-medium truncate max-w-[150px]">{item.product?.name}</span>
                <span className="text-slate-400 font-bold">x{item.quantity}</span>
                <span className="font-bold text-slate-800">${((item.product?.discountedPrice || item.product?.price || 0) * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-3.5 text-xs">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-800">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Shipping</span>
              <span className="font-semibold text-slate-800">{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Tax (8%)</span>
              <span className="font-semibold text-slate-800">${tax.toFixed(2)}</span>
            </div>
            
            <div className="border-t border-slate-100 pt-4 flex justify-between font-extrabold text-slate-900 text-sm">
              <span>Order Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={handlePlaceOrder}
            disabled={placingOrder}
            className="w-full bg-slate-900 hover:bg-primary text-white font-semibold py-3.5 px-4 rounded-2xl shadow-lg shadow-slate-900/10 hover:shadow-primary/20 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
          >
            {placingOrder ? (
              <RefreshCw className="animate-spin" size={18} />
            ) : (
              <>
                <ShieldCheck size={18} />
                <span>Place Order & Pay</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
