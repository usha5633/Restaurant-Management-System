import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import {
  DashboardIcon,
  UtensilsIcon,
  ShoppingBagIcon,
  TableIcon,
  CalendarIcon,
  UsersIcon,
  BoxIcon,
  TagIcon,
  ChartIcon,
  SettingsIcon,
  LogoutIcon,
  CloseIcon,
} from './Icons';

const AdminLayout: React.FC = () => {
  const { state, logout } = useAppContext();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: DashboardIcon },
    { to: '/admin/orders', label: 'Orders & Billing', icon: ShoppingBagIcon },
    { to: '/admin/menu', label: 'Menu & Categories', icon: UtensilsIcon },
    { to: '/admin/tables', label: 'Tables', icon: TableIcon },
    { to: '/admin/reservations', label: 'Reservations', icon: CalendarIcon },
    { to: '/admin/customers', label: 'Customers', icon: UsersIcon },
    { to: '/admin/inventory', label: 'Inventory', icon: BoxIcon },
    { to: '/admin/deals', label: 'Deals & Promos', icon: TagIcon },
    { to: '/admin/staff', label: 'Staff', icon: UsersIcon },
    { to: '/admin/reports', label: 'Reports & Analytics', icon: ChartIcon },
    { to: '/admin/settings', label: 'Settings', icon: SettingsIcon },
  ];

  const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
      isActive
        ? 'bg-orange-600 text-white shadow-sm shadow-orange-200'
        : 'text-slate-600 hover:bg-orange-50 hover:text-orange-600'
    }`;

  const handleLogout = () => {
    logout();
    navigate('/portal-login');
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`no-print fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-white border-r border-slate-200/80 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-5 py-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center shadow-sm">
              <UtensilsIcon className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold font-serif text-slate-900 leading-tight">The Manna</h1>
              <span className="text-[11px] font-semibold text-orange-600 uppercase tracking-wider">Admin Suite</span>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 rounded-lg text-slate-400 hover:text-slate-700"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={navLinkClasses}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100 space-y-2">
          <div className="px-3 py-2 rounded-xl bg-orange-50 border border-orange-100">
            <p className="text-xs font-bold text-slate-900 truncate">{state.user?.name}</p>
            <p className="text-[11px] text-slate-500 truncate">{state.user?.email}</p>
          </div>
          <div className="flex items-center justify-between gap-2">
            <NavLink
              to="/"
              className="flex-1 text-center py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              Storefront
            </NavLink>
            <button
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors"
            >
              <LogoutIcon className="w-3.5 h-3.5" />
              Exit
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print lg:hidden bg-white border-b border-slate-200 px-4 h-14 flex items-center justify-between sticky top-0 z-20">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg text-slate-700 hover:bg-orange-50"
            aria-label="Open menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span className="font-serif font-bold text-slate-900">Admin Panel</span>
          <div className="w-8" />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
