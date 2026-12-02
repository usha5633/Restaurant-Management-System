import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { CartIcon, UtensilsIcon, LogoutIcon, CloseIcon } from './Icons';

const Header: React.FC = () => {
  const { state, logout } = useAppContext();
  const { user, cart } = state;
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const cartItemCount = cart.reduce((count, item) => count + item.quantity, 0);

  const handleLogout = () => {
    logout();
    setIsMobileMenuOpen(false);
    navigate('/');
  };

  const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-semibold transition-colors px-3 py-2 rounded-lg ${
      isActive
        ? 'text-orange-600 bg-orange-50'
        : 'text-slate-600 hover:text-orange-600 hover:bg-orange-50/60'
    }`;

  const mobileNavLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `block py-2.5 px-4 text-sm font-semibold rounded-lg transition-colors ${
      isActive ? 'bg-orange-50 text-orange-600' : 'text-slate-700 hover:bg-slate-50'
    }`;

  const portalPath = user?.role === 'admin' ? '/admin/dashboard' : user?.role === 'staff' ? '/staff/dashboard' : '/profile';

  return (
    <header className="no-print bg-white/95 backdrop-blur-md border-b border-orange-100 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center shadow-sm shadow-orange-200 group-hover:scale-105 transition-transform">
            <UtensilsIcon className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xl font-bold font-serif text-slate-900 tracking-tight block leading-none">
              The Manna
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-orange-600">
              Fine Dining
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          <NavLink to="/" className={navLinkClasses} end>Home</NavLink>
          <NavLink to="/menu" className={navLinkClasses}>Menu</NavLink>
          <NavLink to="/reservations" className={navLinkClasses}>Reservations</NavLink>
          <NavLink to="/track" className={navLinkClasses}>Track Order</NavLink>
          <NavLink to="/about" className={navLinkClasses}>About</NavLink>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <NavLink
            to="/cart"
            className="relative p-2.5 rounded-xl bg-orange-50 text-orange-600 hover:bg-orange-100 transition-colors"
            aria-label="Shopping Cart"
          >
            <CartIcon className="w-5 h-5" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-orange-600 text-white text-[11px] font-bold rounded-full h-5 min-w-[20px] px-1 flex items-center justify-center shadow">
                {cartItemCount}
              </span>
            )}
          </NavLink>

          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                <Link
                  to={portalPath}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
                >
                  <span className="w-5 h-5 rounded-full bg-orange-500 text-white flex items-center justify-center text-[11px] font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span>{user.role === 'customer' ? 'My Account' : `${user.role.toUpperCase()} Portal`}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="Logout"
                >
                  <LogoutIcon className="w-5 h-5" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/reservations"
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-orange-600 text-white hover:bg-orange-700 shadow-sm shadow-orange-200 transition-colors"
                >
                  Book Table
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-orange-50 transition-colors"
            aria-label="Toggle Menu"
          >
            {isMobileMenuOpen ? (
              <CloseIcon className="w-6 h-6" />
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-4 py-3 space-y-1 shadow-lg">
          <NavLink to="/" className={mobileNavLinkClasses} end onClick={() => setIsMobileMenuOpen(false)}>Home</NavLink>
          <NavLink to="/menu" className={mobileNavLinkClasses} onClick={() => setIsMobileMenuOpen(false)}>Menu</NavLink>
          <NavLink to="/reservations" className={mobileNavLinkClasses} onClick={() => setIsMobileMenuOpen(false)}>Book a Table</NavLink>
          <NavLink to="/track" className={mobileNavLinkClasses} onClick={() => setIsMobileMenuOpen(false)}>Track Order</NavLink>
          <NavLink to="/about" className={mobileNavLinkClasses} onClick={() => setIsMobileMenuOpen(false)}>About Us</NavLink>

          <div className="pt-3 mt-2 border-t border-slate-100 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to={portalPath}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-center py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold"
                >
                  {user.role === 'customer' ? `Profile (${user.name})` : `Go to ${user.role.toUpperCase()} Portal`}
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-center py-2.5 rounded-xl bg-rose-50 text-rose-600 text-sm font-semibold"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-center py-2.5 rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold"
                >
                  Customer Login
                </Link>
                <Link
                  to="/portal-login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-center py-2.5 rounded-xl bg-orange-600 text-white text-sm font-semibold"
                >
                  Staff Portal
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
