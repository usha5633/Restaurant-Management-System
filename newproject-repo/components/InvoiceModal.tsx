import React from 'react';
import type { Order } from '../types';
import { formatCurrency, formatDateTime } from '../utils/format';
import { CloseIcon, PrinterIcon, UtensilsIcon } from './Icons';

interface InvoiceModalProps {
  order: Order | null;
  onClose: () => void;
}

const InvoiceModal: React.FC<InvoiceModalProps> = ({ order, onClose }) => {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden animate-fade-up">
        <div className="no-print flex items-center justify-between px-6 py-4 bg-orange-50 border-b border-orange-100">
          <h3 className="font-bold text-slate-900">Tax Invoice / Receipt</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 bg-orange-600 text-white px-3.5 py-1.5 rounded-lg text-sm font-semibold hover:bg-orange-700 transition-colors"
            >
              <PrinterIcon className="w-4 h-4" />
              Print
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-orange-100 hover:text-slate-800 transition-colors"
              aria-label="Close invoice"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div id="printable-invoice" className="p-6 sm:p-8 text-sm text-slate-700">
          {/* Restaurant Header */}
          <div className="text-center border-b border-dashed border-slate-300 pb-5 mb-5">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-orange-600 text-white mb-2">
              <UtensilsIcon className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-slate-900">The Manna Restaurant</h2>
            <p className="text-xs text-slate-500 mt-0.5">42 Culinary Square, Indiranagar, Bengaluru • +91 80 4123 9000</p>
            <p className="text-xs text-slate-400">GSTIN: 29AABCM1234F1Z5</p>
          </div>

          {/* Order Metadata */}
          <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl mb-5">
            <div>
              <span className="text-slate-400 block">Invoice / Order #</span>
              <span className="font-bold text-slate-900">{order.orderNumber || order.id.slice(-8).toUpperCase()}</span>
            </div>
            <div className="text-right">
              <span className="text-slate-400 block">Date & Time</span>
              <span className="font-medium text-slate-800">{formatDateTime(order.createdAt)}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Customer</span>
              <span className="font-medium text-slate-800">{order.customerName || 'Guest Customer'}</span>
            </div>
            <div className="text-right">
              <span className="text-slate-400 block">Order Type</span>
              <span className="font-medium text-slate-800 capitalize">
                {order.orderType.replace('-', ' ')}
                {order.orderType === 'dine-in' && order.tableNumber ? ` (${order.tableNumber})` : ''}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Payment Method</span>
              <span className="font-semibold uppercase text-slate-800">{order.paymentMethod}</span>
            </div>
            <div className="text-right">
              <span className="text-slate-400 block">Payment Status</span>
              <span
                className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                  order.paymentStatus === 'paid'
                    ? 'bg-emerald-100 text-emerald-700'
                    : order.paymentStatus === 'refunded'
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-amber-100 text-amber-700'
                }`}
              >
                {order.paymentStatus}
              </span>
            </div>
          </div>

          {/* Line Items */}
          <table className="w-full mb-5">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-400">
                <th className="py-2 text-left">Item</th>
                <th className="py-2 text-center">Qty</th>
                <th className="py-2 text-right">Price</th>
                <th className="py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.items.map((item, idx) => (
                <tr key={`${item.id}-${idx}`}>
                  <td className="py-2.5 pr-2 font-medium text-slate-800">{item.name}</td>
                  <td className="py-2.5 text-center text-slate-600">{item.quantity}</td>
                  <td className="py-2.5 text-right text-slate-600">{formatCurrency(item.price)}</td>
                  <td className="py-2.5 text-right font-semibold text-slate-900">
                    {formatCurrency(item.price * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div className="border-t border-dashed border-slate-300 pt-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal ?? order.total)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-600 font-medium">
                <span>Promo Discount {order.dealCode ? `(${order.dealCode})` : ''}</span>
                <span>-{formatCurrency(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>GST (5%)</span>
              <span>{formatCurrency(order.tax ?? 0)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-slate-900 border-t border-slate-200 pt-2.5 mt-2">
              <span>Grand Total</span>
              <span className="text-orange-600">{formatCurrency(order.total)}</span>
            </div>
          </div>

          {order.notes && (
            <div className="mt-4 p-3 rounded-lg bg-orange-50 text-xs text-orange-900">
              <span className="font-semibold">Kitchen Note:</span> {order.notes}
            </div>
          )}

          <p className="text-center text-xs text-slate-400 mt-6 pt-4 border-t border-slate-100">
            Thank you for dining with The Manna Restaurant! Visit again soon.
          </p>
        </div>
      </div>
    </div>
  );
};

export default InvoiceModal;

