import React from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { AppProvider, useAppContext } from './context/AppContext';

import Header from './components/Header';
import Footer from './components/Footer';
import AdminLayout from './components/AdminLayout';
import StaffLayout from './components/StaffLayout';
import ToastContainer from './components/ToastContainer';
import ErrorBoundary from './components/ErrorBoundary';
import {
  HomePage,
  MenuPage,
  CartPage,
  AboutPage,
  PaymentPage,
  OrderSuccessPage,
  OrderTrackingPage,
  ReservationsPage,
  CustomerProfilePage,
} from './pages/CustomerPages';
import { StaffDashboardPage, StaffTablesPage } from './pages/StaffPages';
import {
  AdminDashboardPage,
  AdminMenuPage,
  AdminOrdersPage,
  AdminDealsPage,
  AdminStaffPage,
  AdminTablesPage,
  AdminReservationsPage,
  AdminCustomersPage,
  AdminInventoryPage,
  AdminReportsPage,
  AdminSettingsPage,
} from './pages/AdminPages';
import { PortalLoginPage, CustomerAuthPage } from './pages/AuthPages';

const CustomerLayout: React.FC = () => (
  <div className="flex flex-col min-h-screen bg-brand-light">
    <Header />
    <main className="flex-grow">
      <Outlet />
    </main>
    <Footer />
  </div>
);

const ProtectedAdminRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { state } = useAppContext();
  if (state.user?.role !== 'admin') {
    return <Navigate to="/portal-login" replace />;
  }
  return children;
};

const ProtectedStaffRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { state } = useAppContext();
  if (state.user?.role !== 'staff' && state.user?.role !== 'admin') {
    return <Navigate to="/portal-login" replace />;
  }
  return children;
};

const AppContent: React.FC = () => {
  const { state, refreshData } = useAppContext();

  if (state.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-light">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl border-4 border-orange-200 border-t-orange-600 animate-spin mx-auto mb-4" />
          <h1 className="text-2xl font-serif font-bold text-slate-900 mb-1">The Manna Restaurant</h1>
          <p className="text-sm text-slate-500">Preparing your dining experience...</p>
        </div>
      </div>
    );
  }

  if (state.error && state.menuItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-orange-50/40 p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-rose-100 shadow-lg p-8 text-center">
          <h1 className="text-2xl font-serif font-bold text-rose-700 mb-2">Backend Connection Issue</h1>
          <p className="text-sm text-slate-600 mb-3">
            Could not reach the restaurant server. Please verify the backend API and MongoDB are running.
          </p>
          <p className="text-xs text-rose-600 bg-rose-50 rounded-xl p-3 mb-6">{state.error}</p>
          <button
            onClick={() => refreshData()}
            className="px-6 py-2.5 rounded-xl bg-orange-600 text-white text-sm font-semibold hover:bg-orange-700"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<CustomerLayout />}>
          <Route index element={<HomePage />} />
          <Route path="menu" element={<MenuPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="payment" element={<PaymentPage />} />
          <Route path="order-success" element={<OrderSuccessPage />} />
          <Route path="track" element={<OrderTrackingPage />} />
          <Route path="track/:orderNumber" element={<OrderTrackingPage />} />
          <Route path="reservations" element={<ReservationsPage />} />
          <Route path="login" element={<CustomerAuthPage defaultMode="login" />} />
          <Route path="register" element={<CustomerAuthPage defaultMode="register" />} />
          <Route path="profile" element={<CustomerProfilePage />} />
        </Route>

        <Route
          path="/staff"
          element={
            <ProtectedStaffRoute>
              <StaffLayout />
            </ProtectedStaffRoute>
          }
        >
          <Route index element={<Navigate to="/staff/dashboard" replace />} />
          <Route path="dashboard" element={<StaffDashboardPage />} />
          <Route path="tables" element={<StaffTablesPage />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <AdminLayout />
            </ProtectedAdminRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="menu" element={<AdminMenuPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="tables" element={<AdminTablesPage />} />
          <Route path="reservations" element={<AdminReservationsPage />} />
          <Route path="customers" element={<AdminCustomersPage />} />
          <Route path="inventory" element={<AdminInventoryPage />} />
          <Route path="deals" element={<AdminDealsPage />} />
          <Route path="staff" element={<AdminStaffPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>

        <Route path="/portal-login" element={<PortalLoginPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer />
    </Router>
  );
};

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ErrorBoundary>
  );
};

export default App;
