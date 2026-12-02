import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { UtensilsIcon } from '../components/Icons';

export const PortalLoginPage: React.FC = () => {
  const { login } = useAppContext();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const result = await login(email, password, true);
    setSubmitting(false);

    if (!result.ok || !result.user) {
      setError(result.error || 'Invalid credentials.');
      return;
    }

    if (result.user.role === 'admin') {
      navigate('/admin/dashboard');
    } else if (result.user.role === 'staff') {
      navigate('/staff/dashboard');
    }
  };

  const fillDemo = (role: 'admin' | 'staff') => {
    if (role === 'admin') {
      setEmail('admin@manna.com');
      setPassword('admin123');
    } else {
      setEmail('staff@manna.com');
      setPassword('staff123');
    }
    setError('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-white to-orange-100/60 p-4">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-xl border border-orange-100 overflow-hidden grid md:grid-cols-2">
        <div className="p-8 sm:p-10">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center shadow-sm">
              <UtensilsIcon className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold font-serif text-slate-900">Portal Login</h1>
              <p className="text-xs text-slate-500">Staff & Administration Access</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 text-sm"
                placeholder="admin@manna.com"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 text-sm"
                placeholder="••••••••"
                required
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-orange-600 text-white py-3 rounded-xl font-semibold text-sm hover:bg-orange-700 transition-colors shadow-sm shadow-orange-200 disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In to Portal'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-500 mb-2.5">Quick Demo Credentials:</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('admin')}
                className="px-3 py-2 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-semibold transition-colors text-left"
              >
                Admin Demo
                <span className="block text-[10px] text-orange-500 font-normal">admin@manna.com</span>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('staff')}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors text-left"
              >
                Staff Demo
                <span className="block text-[10px] text-slate-500 font-normal">staff@manna.com</span>
              </button>
            </div>
          </div>

          <div className="text-center mt-6">
            <Link to="/" className="text-xs font-semibold text-orange-600 hover:underline">
              &larr; Return to Restaurant Storefront
            </Link>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-600 to-orange-700 text-white p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-xs font-semibold mb-4">
              Role-Based Access Control
            </span>
            <h2 className="text-2xl font-serif font-bold mb-6">Operational Excellence at Every Table</h2>
            <div className="space-y-5">
              <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm">
                <h3 className="font-bold text-base mb-1">Administrator Suite</h3>
                <p className="text-xs text-orange-100 leading-relaxed">
                  Full analytics dashboard, daily/weekly/monthly revenue charts, menu & category CRUD, inventory alerts, table & reservation control, staff directory, and billing.
                </p>
              </div>
              <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm">
                <h3 className="font-bold text-base mb-1">Kitchen & Floor Staff</h3>
                <p className="text-xs text-orange-100 leading-relaxed">
                  Live order board to move tickets from Pending &rarr; Preparing &rarr; Ready &rarr; Completed, settle dine-in cash bills, and seat table reservations.
                </p>
              </div>
            </div>
          </div>
          <p className="text-[11px] text-orange-200 mt-8">
            Secured with salted scrypt password hashing &amp; signed HMAC bearer tokens.
          </p>
        </div>
      </div>
    </div>
  );
};

export const CustomerAuthPage: React.FC<{ defaultMode?: 'login' | 'register' }> = ({
  defaultMode = 'login',
}) => {
  const { login, register } = useAppContext();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>(defaultMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    if (mode === 'login') {
      const res = await login(email, password, false);
      setSubmitting(false);
      if (!res.ok) {
        setError(res.error || 'Invalid credentials');
        return;
      }
      if (res.user?.role === 'admin') navigate('/admin/dashboard');
      else if (res.user?.role === 'staff') navigate('/staff/dashboard');
      else navigate('/profile');
    } else {
      const res = await register({ name, email, password, phone, address });
      setSubmitting(false);
      if (!res.ok) {
        setError(res.error || 'Registration failed');
        return;
      }
      navigate('/profile');
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12 bg-orange-50/40">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-lg border border-orange-100 p-8">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-serif font-bold text-slate-900">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {mode === 'login'
              ? 'Sign in to view your orders, reservations & saved profile'
              : 'Join The Manna Restaurant for faster checkout & tracking'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-orange-50 mb-6 border border-orange-100">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-bold transition-all ${
              mode === 'login' ? 'bg-orange-600 text-white shadow-sm' : 'text-slate-600'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-bold transition-all ${
              mode === 'register' ? 'bg-orange-600 text-white shadow-sm' : 'text-slate-600'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Full Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ananya Sharma"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98111 22334"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Indiranagar"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Email Address *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="customer@manna.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Password *</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 6 characters"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
              required
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-orange-600 text-white py-3 rounded-xl font-semibold text-sm hover:bg-orange-700 transition-colors shadow-sm shadow-orange-200 disabled:opacity-60"
          >
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {mode === 'login' && (
          <div className="mt-5 p-3.5 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-800">Demo Customer Account</p>
              <p className="text-[11px] text-slate-500">customer@manna.com / customer123</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEmail('customer@manna.com');
                setPassword('customer123');
              }}
              className="px-3 py-1.5 rounded-lg bg-white border border-orange-200 text-xs font-semibold text-orange-600 hover:bg-orange-100"
            >
              Fill
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
