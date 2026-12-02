import React, { useEffect, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import InvoiceModal from '../components/InvoiceModal';
import type { Order, OrderStatus, RestaurantTable } from '../types';
import { formatCurrency, formatDateTime } from '../utils/format';
import { PrinterIcon, CheckCircleIcon } from '../components/Icons';

const STATUS_BADGE: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-800',
  preparing: 'bg-sky-100 text-sky-800',
  ready: 'bg-emerald-100 text-emerald-800',
  completed: 'bg-slate-200 text-slate-700',
  cancelled: 'bg-rose-100 text-rose-700',
};

const NEXT_STATUS: Partial<Record<OrderStatus, { status: OrderStatus; label: string }>> = {
  pending: { status: 'preparing', label: 'Start Preparing' },
  preparing: { status: 'ready', label: 'Mark Ready to Serve' },
  ready: { status: 'completed', label: 'Complete Order' },
};

export const StaffDashboardPage: React.FC = () => {
  const { state, refreshAdminData, updateOrderStatus, updatePaymentStatus } = useAppContext();
  const [filter, setFilter] = useState<'active' | OrderStatus>('active');
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  useEffect(() => {
    refreshAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredOrders = state.orders
    .filter((o) => {
      if (filter === 'active') return o.status !== 'completed' && o.status !== 'cancelled';
      return o.status === filter;
    })
    .sort((a, b) => a.createdAt - b.createdAt);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">Kitchen &amp; Floor Orders</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage live incoming tickets and settle table bills.</p>
        </div>
        <button
          onClick={() => refreshAdminData()}
          className="px-4 py-2 rounded-xl bg-white border border-orange-200 text-orange-600 text-xs font-bold hover:bg-orange-50"
        >
          Refresh Board
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(['active', 'pending', 'preparing', 'ready', 'completed'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all ${
              filter === tab
                ? 'bg-orange-600 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-orange-300'
            }`}
          >
            {tab === 'active' ? 'All Active' : tab}
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-sm">
          <p className="text-slate-600 font-medium">No orders in this queue right now.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredOrders.map((order) => {
            const nextAction = NEXT_STATUS[order.status];
            return (
              <div key={order.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col">
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {order.orderType === 'dine-in' ? `Table ${order.tableNumber || '—'}` : 'Take-Out'}
                    </h3>
                    <p className="text-xs font-semibold text-orange-600">{order.orderNumber}</p>
                    <p className="text-[11px] text-slate-400">{order.customerName} • {formatDateTime(order.createdAt)}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${STATUS_BADGE[order.status]}`}>
                    {order.status}
                  </span>
                </div>

                <div className="py-4 flex-1 space-y-1.5 text-sm">
                  {order.items.map((item, idx) => (
                    <div key={`${item.id}-${idx}`} className="flex justify-between">
                      <span className="text-slate-700">{item.name}</span>
                      <span className="font-bold text-slate-900">&times;{item.quantity}</span>
                    </div>
                  ))}
                  {order.notes && (
                    <div className="mt-2 p-2.5 rounded-lg bg-orange-50 text-xs text-orange-900">
                      <span className="font-bold">Note:</span> {order.notes}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900 text-sm">{formatCurrency(order.total)}</span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold uppercase ${
                          order.paymentStatus === 'paid'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {order.paymentMethod} • {order.paymentStatus}
                      </span>
                      <button
                        onClick={() => setInvoiceOrder(order)}
                        className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200"
                        title="View Invoice"
                      >
                        <PrinterIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {order.paymentStatus !== 'paid' && (
                      <button
                        onClick={() => updatePaymentStatus(order.id, 'paid')}
                        className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-100"
                      >
                        <CheckCircleIcon className="w-4 h-4" />
                        Mark Paid
                      </button>
                    )}
                    {nextAction && (
                      <button
                        onClick={() => updateOrderStatus(order.id, nextAction.status)}
                        className="flex-1 py-2.5 rounded-xl bg-orange-600 text-white text-xs font-bold hover:bg-orange-700 transition-colors"
                      >
                        {nextAction.label}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {invoiceOrder && <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />}
    </div>
  );
};

export const StaffTablesPage: React.FC = () => {
  const { state, refreshAdminData, updateTable, updateReservationStatus } = useAppContext();

  useEffect(() => {
    refreshAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tableColors: Record<RestaurantTable['status'], string> = {
    available: 'border-emerald-200 bg-emerald-50/50',
    occupied: 'border-orange-300 bg-orange-50',
    reserved: 'border-sky-200 bg-sky-50/60',
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">Floor Tables</h1>
        <p className="text-xs text-slate-500 mt-0.5">Tap to update real-time table availability.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {state.tables.map((tbl) => (
          <div key={tbl.id} className={`rounded-2xl border-2 p-4 ${tableColors[tbl.status]}`}>
            <div className="flex justify-between items-start mb-2">
              <span className="text-lg font-extrabold text-slate-900">{tbl.tableNumber}</span>
              <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-white text-slate-700 shadow-xs">
                {tbl.status}
              </span>
            </div>
            <p className="text-xs text-slate-600 mb-3">
              {tbl.location} • {tbl.capacity} Seats
            </p>
            <select
              value={tbl.status}
              onChange={(e) => updateTable(tbl.id, { status: e.target.value as RestaurantTable['status'] })}
              className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold"
            >
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="reserved">Reserved</option>
            </select>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Upcoming Table Reservations</h2>
        {state.reservations.length === 0 ? (
          <p className="text-sm text-slate-500">No reservations found.</p>
        ) : (
          <div className="space-y-3">
            {state.reservations.map((res) => (
              <div key={res.id} className="p-4 rounded-xl border border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-sm text-slate-900">
                    {res.customerName} • {res.guests} Guests ({res.date} @ {res.timeSlot})
                  </p>
                  <p className="text-xs text-slate-500">
                    {res.customerPhone} {res.tableNumber ? `• Table ${res.tableNumber}` : ''} • Status: <span className="font-semibold capitalize">{res.status}</span>
                  </p>
                </div>
                <div className="flex gap-2">
                  {res.status === 'pending' && (
                    <button
                      onClick={() => updateReservationStatus(res.id, 'confirmed')}
                      className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-bold"
                    >
                      Confirm
                    </button>
                  )}
                  {(res.status === 'pending' || res.status === 'confirmed') && (
                    <button
                      onClick={() => updateReservationStatus(res.id, 'seated')}
                      className="px-3 py-1.5 rounded-lg bg-orange-600 text-white text-xs font-bold"
                    >
                      Seat Guest
                    </button>
                  )}
                  {res.status === 'seated' && (
                    <button
                      onClick={() => updateReservationStatus(res.id, 'completed')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold"
                    >
                      Complete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
