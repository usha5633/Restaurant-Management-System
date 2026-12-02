import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { ChefHatIcon, LogoutIcon, ShoppingBagIcon, TableIcon } from './Icons';

const StaffLayout: React.FC = () => {
  const { state, logout } = useAppContext();
  const navigate = useNavigate();

  const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
      isActive
        ? 'bg-orange-600 text-white shadow-sm shadow-orange-200'
        : 'text-slate-600 hover:bg-orange-50 hover:text-orange-600'
    }`;

  const handleLogout = () => {
    logout();
    navigate('/portal-login');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-orange-50/40">
      <aside className="no-print w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-orange-100 p-4 flex-shrink-0 flex flex-col">
        <div className="flex items-center gap-2.5 mb-6 px-2 pt-1">
          <div className="w-9 h-9 rounded-xl bg-orange-600 text-white flex items-center justify-center">
            <ChefHatIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold font-serif text-slate-900 leading-tight">Staff Kitchen</h1>
            <span className="text-[11px] font-semibold text-orange-600 uppercase tracking-wider">Live Operations</span>
          </div>
        </div>

        <nav className="flex-grow">
          <ul className="space-y-1.5 flex lg:block gap-2 overflow-x-auto">
            <li>
              <NavLink to="/staff/dashboard" className={navLinkClasses}>
                <ShoppingBagIcon className="w-4 h-4" />
                Active Orders
              </NavLink>
            </li>
            <li>
              <NavLink to="/staff/tables" className={navLinkClasses}>
                <TableIcon className="w-4 h-4" />
                Tables & Bookings
              </NavLink>
            </li>
          </ul>
        </nav>

        <div className="mt-6 pt-4 border-t border-slate-100 hidden lg:block space-y-2">
          <div className="px-3 py-2 rounded-xl bg-orange-50">
            <p className="text-xs font-bold text-slate-900">{state.user?.name}</p>
            <p className="text-[11px] text-slate-500">{state.user?.staffDetails?.position || 'Staff'}</p>
          </div>
          <div className="flex gap-2">
            <NavLink to="/" className="flex-1 text-center py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200">
              Storefront
            </NavLink>
            <button onClick={handleLogout} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100">
              <LogoutIcon className="w-3.5 h-3.5" />
              Exit
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full mx-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default StaffLayout;
