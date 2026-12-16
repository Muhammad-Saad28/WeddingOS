'use client';

import React, { useState } from 'react';
import { BRAND_CONFIG } from '@/config/brand';
import { useApp } from '@/context/AppContext';
import { BusinessCategory, PakistaniCity } from '@/types';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconSparkles } from '@/components/ui/Icons';
import { useToast } from '@/components/ui/Toast';

const CITIES: PakistaniCity[] = [
  'Lahore',
  'Karachi',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
];

const BUSINESS_CATEGORIES: BusinessCategory[] = [
  'Marriage Hall / Marquee',
  'Catering',
  'Decoration',
  'Photography & Videography',
  'Makeup & Salon',
  'Bridal & Groom Clothing',
  'Jewellery',
  'Transportation',
  'Wedding Equipment Rental',
  'Other Wedding Services',
];

export const AuthScreen: React.FC = () => {
  const { login, registerPlanner, registerBusiness, resetPassword } = useApp();
  const { showToast } = useToast();

  const [mode, setMode] = useState<'login' | 'register-planner' | 'register-business' | 'forgot' | 'verify-notice'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Registration fields
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState<PakistaniCity>('Lahore');
  const [category, setCategory] = useState<BusinessCategory>('Marriage Hall / Marquee');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Invalid email or password.');
    } else {
      showToast('Signed in to WeddingOS!');
    }
  };

  const handleRegisterPlanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    const res = await registerPlanner({ name: fullName, email, phone, password, city });
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Registration failed.');
    } else if (res.needsVerification) {
      setMode('verify-notice');
    } else {
      showToast('Planner account created!');
    }
  };

  const handleRegisterBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    const res = await registerBusiness({
      businessName,
      ownerName: fullName,
      email,
      phone,
      password,
      city,
      category,
    });
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Registration failed.');
    } else if (res.needsVerification) {
      setMode('verify-notice');
    } else {
      showToast(`${businessName} registered as ${category}!`);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await resetPassword(email);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Could not send reset email.');
    } else {
      showToast('Password reset email sent!');
      setMode('login');
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAF6EF]">
      {/* Left Branded Editorial Panel */}
      <div className="lg:w-5/12 bg-gradient-to-br from-[#431323] via-[#681F36] to-[#8D3A53] text-[#FFFCF8] p-8 lg:p-12 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#C5A36A] to-[#E2D1AE] flex items-center justify-center text-[#431323]">
              <IconSparkles size={20} />
            </div>
            <div>
              <span className="font-serif text-2xl font-semibold">{BRAND_CONFIG.name}</span>
              <span className="block text-[10px] uppercase tracking-[0.25em] text-[#E2D1AE]">
                {BRAND_CONFIG.tagline}
              </span>
            </div>
          </div>

          <h2 className="font-serif text-3xl lg:text-4xl font-semibold mt-12 leading-tight">
            One unified platform for Pakistani wedding planners &amp; businesses.
          </h2>
          <p className="text-sm text-[#FAF6EF]/80 mt-4 leading-relaxed">
            Planners manage weddings, functions, budgets, halls, catering menus, and bookings.
            Businesses receive a dedicated dashboard tailored to their exact category.
          </p>
        </div>

        <div className="mt-10 pt-6 border-t border-white/15 space-y-2.5">
          <p className="text-[11px] uppercase tracking-wider text-[#E2D1AE] font-semibold">
            Quick Test Sign-In (Supabase Accounts)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'Planner (Ayesha)', email: 'planner01@weddingos.test' },
              { label: 'Planner (Usman)', email: 'planner02@weddingos.test' },
              { label: 'Marriage Hall', email: 'hall01@weddingos.test' },
              { label: 'Catering', email: 'catering01@weddingos.test' },
              { label: 'Decoration', email: 'decor01@weddingos.test' },
              { label: 'Photography', email: 'photo01@weddingos.test' },
              { label: 'Makeup & Salon', email: 'salon01@weddingos.test' },
              { label: 'Bridal & Groom Clothing', email: 'clothing01@weddingos.test' },
              { label: 'Jewellery', email: 'jewellery01@weddingos.test' },
              { label: 'Transportation', email: 'transport01@weddingos.test' },
              { label: 'Equipment Rental', email: 'rental01@weddingos.test' },
              { label: 'Other Services', email: 'other01@weddingos.test' },
            ].map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setMode('login');
                  setEmail(acc.email);
                  setPassword('TestPassword123!');
                  setError('');
                }}
                className="px-2.5 py-1 rounded-lg text-xs bg-white/10 hover:bg-[#C5A36A] hover:text-[#431323] transition-colors cursor-pointer"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Auth Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <Card className="w-full max-w-md" padding="lg">
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <h1 className="font-serif text-2xl font-semibold text-[#431323]">Welcome Back</h1>
                <p className="text-xs text-[#82747A] mt-1">Sign in to your Planner or Business panel</p>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#82747A] mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E8DCCE] bg-[#FAF6EF] focus:outline-none focus:border-[#681F36]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-[#82747A]">Password</label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-xs text-[#681F36] hover:underline cursor-pointer"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E8DCCE] bg-[#FAF6EF] focus:outline-none focus:border-[#681F36]"
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-[#30232A]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="accent-[#681F36]"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => { setError(''); setMode('forgot'); }}
                  className="text-[#681F36] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>

              <div className="pt-4 border-t border-[#E8DCCE] text-center space-y-2">
                <p className="text-xs text-[#82747A]">New to {BRAND_CONFIG.name}?</p>
                <div className="grid grid-cols-2 gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => { setError(''); setMode('register-planner'); }}>
                    Register as Planner
                  </Button>
                  <Button type="button" variant="secondary" size="sm" onClick={() => { setError(''); setMode('register-business'); }}>
                    Register Business
                  </Button>
                </div>
              </div>
            </form>
          )}

          {mode === 'register-planner' && (
            <form onSubmit={handleRegisterPlanner} className="space-y-3.5">
              <div>
                <h1 className="font-serif text-2xl font-semibold text-[#431323]">Planner Registration</h1>
                <p className="text-xs text-[#82747A] mt-0.5">Manage weddings, budgets &amp; vendors</p>
              </div>
              {error && <div className="p-2.5 rounded-xl bg-red-50 text-xs text-red-800">{error}</div>}
              <input required placeholder="Full Name *" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
              <input required type="email" placeholder="Email *" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
                <select value={city} onChange={(e) => setCity(e.target.value as PakistaniCity)} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]">
                  {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <input required type="password" placeholder="Password *" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
              <input required type="password" placeholder="Confirm Password *" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Creating account...' : 'Create Planner Account'}
              </Button>
              <button type="button" onClick={() => setMode('login')} className="w-full text-xs text-[#681F36] hover:underline cursor-pointer">
                Back to Sign In
              </button>
            </form>
          )}

          {mode === 'register-business' && (
            <form onSubmit={handleRegisterBusiness} className="space-y-3.5">
              <div>
                <h1 className="font-serif text-2xl font-semibold text-[#431323]">Business Registration</h1>
                <p className="text-xs text-[#82747A] mt-0.5">Select your category to unlock your custom dashboard</p>
              </div>
              {error && <div className="p-2.5 rounded-xl bg-red-50 text-xs text-red-800">{error}</div>}
              <input required placeholder="Business Name *" value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
              <select value={category} onChange={(e) => setCategory(e.target.value as BusinessCategory)} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE] bg-[#FAF6EF] font-medium">
                {BUSINESS_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
              </select>
              <input required placeholder="Owner Full Name *" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
              <input required type="email" placeholder="Business Email *" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
              <div className="grid grid-cols-2 gap-2">
                <input required placeholder="Phone *" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
                <select value={city} onChange={(e) => setCity(e.target.value as PakistaniCity)} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]">
                  {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <input required type="password" placeholder="Password *" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
              <input required type="password" placeholder="Confirm Password *" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Creating business...' : 'Create Business Dashboard'}
              </Button>
              <button type="button" onClick={() => setMode('login')} className="w-full text-xs text-[#681F36] hover:underline cursor-pointer">
                Back to Sign In
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgot} className="space-y-4">
              <h1 className="font-serif text-2xl font-semibold text-[#431323]">Reset Password</h1>
              {error && <div className="p-2.5 rounded-xl bg-red-50 text-xs text-red-800">{error}</div>}
              <input required type="email" placeholder="Enter your account email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Sending...' : 'Send Reset Link'}
              </Button>
              <button type="button" onClick={() => setMode('login')} className="w-full text-xs text-[#681F36] hover:underline cursor-pointer">
                Back to Sign In
              </button>
            </form>
          )}

          {mode === 'verify-notice' && (
            <div className="space-y-4 text-center">
              <h1 className="font-serif text-2xl font-semibold text-[#431323]">Check Your Email</h1>
              <p className="text-sm text-[#82747A]">
                We sent a verification link to <strong>{email}</strong>. Please verify your email and then sign in.
              </p>
              <Button onClick={() => setMode('login')} className="w-full">
                Go to Sign In
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
