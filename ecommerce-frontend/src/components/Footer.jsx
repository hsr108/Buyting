import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Share2, Globe, Send, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800">
      {/* Top Banner (Value Propositions) */}
      <div className="border-b border-slate-800 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="p-3 bg-slate-800 rounded-2xl text-primary">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h4 className="font-semibold text-white">100% Secure Checkout</h4>
            <p className="text-sm text-slate-500">Your transactions are protected by bank-grade security.</p>
          </div>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="p-3 bg-slate-800 rounded-2xl text-primary">
            <MapPin size={24} />
          </div>
          <div>
            <h4 className="font-semibold text-white">Fast Nationwide Delivery</h4>
            <p className="text-sm text-slate-500">Shipped within 24 hours with real-time tracking logs.</p>
          </div>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="p-3 bg-slate-800 rounded-2xl text-primary">
            <Phone size={24} />
          </div>
          <div>
            <h4 className="font-semibold text-white">24/7 Dedicated Support</h4>
            <p className="text-sm text-slate-500">Get in touch with our team anytime for fast assistance.</p>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand / About */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="bg-primary text-white p-2 rounded-lg flex items-center justify-center font-black h-8 w-8 text-sm">O</span>
            <span className="font-bold text-white text-lg">Om<span className="text-primary">Creations</span></span>
          </div>
          <p className="text-sm text-slate-500">
            Handcrafted with love. Discover premium-quality lifestyle accessories, customizable items, and essential merchandise suited for every event.
          </p>
          <div className="flex space-x-4">
            <a href="#" className="hover:text-primary transition-colors text-slate-500"><Share2 size={18} /></a>
            <a href="#" className="hover:text-primary transition-colors text-slate-500"><Globe size={18} /></a>
            <a href="#" className="hover:text-primary transition-colors text-slate-500"><Send size={18} /></a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="font-semibold text-white mb-4 text-sm tracking-wider uppercase">Shop Categories</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/shop" className="hover:text-white transition-colors">All Products</Link></li>
            <li><Link to="/shop" className="hover:text-white transition-colors">New Arrivals</Link></li>
            <li><Link to="/shop" className="hover:text-white transition-colors">Featured Items</Link></li>
            <li><Link to="/shop" className="hover:text-white transition-colors">Promotions & Discounts</Link></li>
          </ul>
        </div>

        {/* Support */}
        <div>
          <h3 className="font-semibold text-white mb-4 text-sm tracking-wider uppercase">Customer Support</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/profile?tab=orders" className="hover:text-white transition-colors">Track Orders</Link></li>
            <li><Link to="/cart" className="hover:text-white transition-colors">Shopping Cart</Link></li>
            <li><a href="#" className="hover:text-white transition-colors">Return Policy</a></li>
            <li><a href="#" className="hover:text-white transition-colors">FAQs</a></li>
          </ul>
        </div>

        {/* Contact Info */}
        <div className="space-y-3 text-sm">
          <h3 className="font-semibold text-white mb-4 text-sm tracking-wider uppercase">Get In Touch</h3>
          <div className="flex items-center gap-2">
            <Mail size={16} className="text-primary flex-shrink-0" />
            <span className="truncate">support@omcreations.com</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone size={16} className="text-primary flex-shrink-0" />
            <span>+1 (800) 555-0199</span>
          </div>
          <div className="flex items-start gap-2">
            <MapPin size={16} className="text-primary mt-0.5 flex-shrink-0" />
            <span>123 Shopping Plaza, Retail Suite 4B, New York, NY 10001</span>
          </div>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-slate-800 py-6 text-center text-xs text-slate-600 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <p>© {new Date().getFullYear()} Om Creations eCommerce. All rights reserved.</p>
          <div className="flex space-x-4 text-slate-600">
            <a href="#" className="hover:text-white">Privacy Policy</a>
            <span>•</span>
            <a href="#" className="hover:text-white">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
