import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Package, Clock, Eye, XCircle, ArrowRight, RefreshCw, Truck } from 'lucide-react';

export default function Orders() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      navigate('/auth');
    }
  }, [user, navigate]);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [orderDetails, setOrderDetails] = useState({});
  const [trackingDetails, setTrackingDetails] = useState({});
  const [cancellingId, setCancellingId] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/user/orders');
      if (res.data?.success) {
        setOrders(res.data.data.orders || res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user]);

  const handleExpandOrder = async (orderId) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      return;
    }

    setExpandedOrderId(orderId);
    
    // Fetch detailed order info and tracking concurrently if not already cached
    if (!orderDetails[orderId]) {
      try {
        const [detailRes, trackingRes] = await Promise.all([
          api.get(`/user/orders/${orderId}`),
          api.get(`/user/orders/${orderId}/tracking`)
        ]);

        if (detailRes.data?.success) {
          setOrderDetails(prev => ({ ...prev, [orderId]: detailRes.data.data }));
        }
        if (trackingRes.data?.success) {
          setTrackingDetails(prev => ({ ...prev, [orderId]: trackingRes.data.data }));
        }
      } catch (err) {
        console.error('Failed to fetch details for order:', orderId, err);
      }
    }
  };

  const handleCancelOrder = async (orderId) => {
    const reason = prompt('Please enter a reason for cancelling this order (optional):') || 'Customer request';
    setCancellingId(orderId);
    try {
      const res = await api.patch(`/user/orders/${orderId}/cancel`, { reason });
      if (res.data?.success) {
        alert('Order cancelled successfully.');
        // Re-fetch orders to refresh status
        await fetchOrders();
        // Clear cached details
        setOrderDetails(prev => {
          const updated = { ...prev };
          delete updated[orderId];
          return updated;
        });
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel order.');
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'processing': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'shipped': return 'bg-indigo-50 text-indigo-600 border-indigo-100';
      case 'delivered': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'cancelled': return 'bg-red-50 text-red-600 border-red-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Order History</h1>
        <p className="text-sm text-slate-500 mt-1">Manage and track your recent store orders.</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <RefreshCw className="animate-spin text-primary" size={32} />
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-100 rounded-3xl space-y-4">
          <Package className="mx-auto text-slate-300" size={48} />
          <p className="text-slate-500 font-semibold text-lg">No orders placed yet</p>
          <p className="text-slate-400 text-sm">Once you complete checkout, your order will appear here.</p>
          <Link to="/shop" className="inline-block bg-slate-900 text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:bg-primary transition-colors">
            Shop Catalog
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isExpanded = expandedOrderId === order._id;
            const details = orderDetails[order._id];
            const tracking = trackingDetails[order._id];

            return (
              <div key={order._id} className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden transition-all">
                {/* Header Summary */}
                <div className="p-6 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:bg-slate-50/50 cursor-pointer" onClick={() => handleExpandOrder(order._id)}>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 text-sm">Order #{order.orderNumber || order._id.slice(-8).toUpperCase()}</span>
                      <span className={`text-[10px] font-bold border px-2.5 py-0.5 rounded-full uppercase ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                      <Clock size={12} />
                      <span>{new Date(order.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6">
                    <div className="text-left sm:text-right">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Amount Paid</p>
                      <p className="font-bold text-slate-800 text-sm">${order.total?.toFixed(2) || (order.subtotal + order.shipping + order.tax).toFixed(2)}</p>
                    </div>

                    <button className="p-2 border border-slate-200 hover:border-primary text-slate-500 hover:text-primary rounded-xl transition-all">
                      <Eye size={16} />
                    </button>
                  </div>
                </div>

                {/* Expanded Details Panel */}
                {isExpanded && (
                  <div className="border-t border-slate-100 p-6 bg-slate-50/50 space-y-6">
                    {!details ? (
                      <div className="flex justify-center py-4">
                        <RefreshCw className="animate-spin text-primary" size={20} />
                      </div>
                    ) : (
                      <>
                        {/* Tracking Timeline */}
                        {tracking && (
                          <div className="space-y-3.5 border-b border-slate-100 pb-6">
                            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                              <Truck size={14} className="text-primary" />
                              <span>Tracking Steps</span>
                            </h3>
                            <div className="flex items-start gap-4">
                              <div className="relative pl-5 space-y-4">
                                {/* Vertical bar */}
                                <div className="absolute top-1.5 bottom-1.5 left-[5px] w-0.5 bg-slate-200"></div>
                                
                                {tracking.history?.map((step, idx) => (
                                  <div key={idx} className="relative flex flex-col gap-0.5">
                                    {/* Circle node */}
                                    <div className="absolute -left-[19px] top-1 h-2.5 w-2.5 rounded-full bg-primary border-2 border-white shadow-xs"></div>
                                    <span className="text-xs font-bold text-slate-700 capitalize">{step.status}</span>
                                    <span className="text-[10px] text-slate-400 font-semibold">
                                      {new Date(step.timestamp).toLocaleString()}
                                    </span>
                                    {step.comment && <p className="text-[10px] text-slate-500 italic mt-0.5">"{step.comment}"</p>}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Items summary */}
                        <div className="space-y-3">
                          <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Purchased Items</h3>
                          <div className="divide-y divide-slate-100 bg-white border border-slate-100 rounded-xl px-4 py-1.5">
                            {details.items?.map((item, idx) => (
                              <div key={idx} className="flex justify-between items-center py-3 text-xs">
                                <div className="space-y-0.5">
                                  <span className="font-bold text-slate-800">{item.product?.name || 'Handcrafted Product'}</span>
                                  <p className="text-[10px] text-slate-400">Qty: {item.quantity} × ${item.price?.toFixed(2)}</p>
                                </div>
                                <span className="font-bold text-slate-800">${(item.price * item.quantity).toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Delivery address details */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-slate-600">
                          <div className="space-y-1.5">
                            <h4 className="font-bold text-slate-800 uppercase tracking-wider">Shipping Details</h4>
                            <p className="font-semibold text-slate-700">
                              {details.shippingAddress?.street}, {details.shippingAddress?.city}
                            </p>
                            <p>{details.shippingAddress?.state} - {details.shippingAddress?.postalCode}</p>
                            <p className="font-bold text-[10px] uppercase">{details.shippingAddress?.country}</p>
                          </div>
                          
                          <div className="space-y-1.5">
                            <h4 className="font-bold text-slate-800 uppercase tracking-wider">Payment Details</h4>
                            <p className="capitalize">Method: <strong>{details.paymentInfo?.method?.replace(/_/g, ' ')}</strong></p>
                            <p className="capitalize">Status: <strong>{details.paymentInfo?.status}</strong></p>
                          </div>
                        </div>

                        {/* Action buttons */}
                        {(order.status === 'pending' || order.status === 'processing') && (
                          <div className="flex justify-end pt-4 border-t border-slate-100">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCancelOrder(order._id);
                              }}
                              disabled={cancellingId === order._id}
                              className="bg-red-50 hover:bg-red-100 text-red-600 font-semibold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all"
                            >
                              <XCircle size={14} />
                              <span>Cancel Order</span>
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
