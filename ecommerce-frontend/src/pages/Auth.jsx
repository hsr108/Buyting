import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User, KeyRound, ArrowRight, ShieldCheck, RefreshCw } from 'lucide-react';

export default function Auth() {
  const { login, register, verifyEmail, resendOtp } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'otp'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLocalError('');
    setSuccessMsg('');
    setLoading(true);
    
    const result = await login(email, password);
    setLoading(false);
    
    if (result.success) {
      navigate('/');
    } else {
      setLocalError(result.error);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLocalError('');
    setSuccessMsg('');
    setLoading(true);

    const result = await register(name, email, password);
    setLoading(false);

    if (result.success) {
      setSuccessMsg('Registration request successful! An OTP has been sent to your email.');
      setMode('otp');
    } else {
      setLocalError(result.error);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLocalError('');
    setSuccessMsg('');
    setLoading(true);

    const result = await verifyEmail(email, otp);
    setLoading(false);

    if (result.success) {
      setSuccessMsg('Email verified successfully! You can now log in.');
      setMode('login');
      setPassword(''); // clear password for safety
    } else {
      setLocalError(result.error);
    }
  };

  const handleResendOtp = async () => {
    setLocalError('');
    setSuccessMsg('');
    setLoading(true);
    
    const result = await resendOtp(email);
    setLoading(false);

    if (result.success) {
      setSuccessMsg('A new OTP has been sent to your email.');
    } else {
      setLocalError(result.error);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16 bg-slate-50">
      <div className="w-full max-w-md bg-white border border-slate-100 rounded-3xl shadow-xl overflow-hidden p-8 sm:p-10 relative">
        
        {/* Glow accent */}
        <div className="absolute -top-12 -left-12 h-36 w-36 bg-primary/10 rounded-full blur-2xl"></div>
        <div className="absolute -bottom-12 -right-12 h-36 w-36 bg-primary/10 rounded-full blur-2xl"></div>

        {/* Title */}
        <div className="text-center mb-8 relative">
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">
            {mode === 'login' && 'Welcome Back'}
            {mode === 'register' && 'Create Account'}
            {mode === 'otp' && 'Verify Email'}
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            {mode === 'login' && 'Log in to your Om Creations profile'}
            {mode === 'register' && 'Join us today to begin your premium shopping'}
            {mode === 'otp' && `Enter the code sent to ${email}`}
          </p>
        </div>

        {/* Alerts */}
        {localError && (
          <div className="bg-red-50 border border-red-100 text-red-600 rounded-2xl p-4 mb-6 text-sm font-medium animate-shake">
            {localError}
          </div>
        )}

        {successMsg && (
          <div className="bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-2xl p-4 mb-6 text-sm font-medium">
            {successMsg}
          </div>
        )}

        {/* Forms */}
        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-5 relative">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-slate-800 text-sm focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
                <Mail size={18} className="absolute left-4 top-3.5 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-slate-800 text-sm focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
                <Lock size={18} className="absolute left-4 top-3.5 text-slate-400" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-slate-900 text-white rounded-2xl font-semibold shadow-md shadow-slate-900/10 hover:bg-primary hover:shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <RefreshCw className="animate-spin" size={18} />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
            
            <div className="text-center mt-6 text-sm text-slate-500">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setLocalError('');
                  setSuccessMsg('');
                }}
                className="text-primary font-semibold hover:underline"
              >
                Sign Up
              </button>
            </div>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-5 relative">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-slate-800 text-sm focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
                <User size={18} className="absolute left-4 top-3.5 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-slate-800 text-sm focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
                <Mail size={18} className="absolute left-4 top-3.5 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="Min 8 chars, 1 uppercase, 1 symbol"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-slate-800 text-sm focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
                <Lock size={18} className="absolute left-4 top-3.5 text-slate-400" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-slate-900 text-white rounded-2xl font-semibold shadow-md shadow-slate-900/10 hover:bg-primary hover:shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
            >
              {loading ? (
                <RefreshCw className="animate-spin" size={18} />
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>

            <div className="text-center mt-6 text-sm text-slate-500">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setLocalError('');
                  setSuccessMsg('');
                }}
                className="text-primary font-semibold hover:underline"
              >
                Sign In
              </button>
            </div>
          </form>
        )}

        {mode === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-5 relative">
            <div className="flex justify-center mb-4">
              <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-500 rounded-full">
                <ShieldCheck size={36} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 text-center">Enter Verification OTP</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  maxLength={6}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-slate-800 text-center tracking-[0.2em] font-semibold text-lg focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
                <KeyRound size={18} className="absolute left-4 top-4 text-slate-400" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-emerald-600 text-white rounded-2xl font-semibold shadow-md shadow-emerald-600/10 hover:bg-emerald-700 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <RefreshCw className="animate-spin" size={18} />
              ) : (
                <span>Verify & Complete Registration</span>
              )}
            </button>

            <div className="text-center mt-4">
              <button
                type="button"
                onClick={handleResendOtp}
                className="text-sm font-semibold text-slate-500 hover:text-primary transition-colors flex items-center gap-1 mx-auto"
              >
                <RefreshCw size={14} />
                <span>Resend OTP Code</span>
              </button>
            </div>

            <div className="text-center mt-6 text-sm text-slate-400">
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setLocalError('');
                  setSuccessMsg('');
                }}
                className="hover:underline"
              >
                Back to Registration
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
