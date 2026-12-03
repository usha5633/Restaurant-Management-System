import React, { useEffect, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { SalesChart } from '../components/SalesCharts';
import ConfirmModal from '../components/ConfirmModal';
import type { ReservationStatus, RestaurantTable } from '../types';
import { formatCurrency, formatDate } from '../utils/format';
import { PlusIcon, SearchIcon, TrashIcon } from '../components/Icons';

export const AdminTablesPage: React.FC = () => {
  const { state, refreshAdminData, addTable, updateTable, removeTable } = useAppContext();
  const [tableNumber, setTableNumber] = useState('');
  const [capacity, setCapacity] = useState('4');
  const [location, setLocation] = useState<RestaurantTable['location']>('Indoor');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    refreshAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await addTable({ tableNumber, capacity: Number(capacity) || 4, location });
    if (ok) setTableNumber('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">Table Management</h1>
        <p className="text-xs text-slate-500 mt-0.5">Configure floor seating, capacities, and live occupancy status.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Add Dining Table</h2>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Table Number *</label>
            <input type="text" value={tableNumber} onChange={(e) => setTableNumber(e.target.value)} placeholder="T-09" required className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Seating Capacity</label>
            <input type="number" min="1" max="20" value={capacity} onChange={(e) => setCapacity(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Zone / Location</label>
            <select value={location} onChange={(e) => setLocation(e.target.value as any)} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white">
              <option value="Indoor">Indoor</option>
              <option value="Window">Window</option>
              <option value="Patio">Patio</option>
              <option value="VIP">VIP</option>
            </select>
          </div>
          <button type="submit" className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-orange-600 text-white text-xs font-bold hover:bg-orange-700">
            <PlusIcon className="w-4 h-4" /> Add Table
          </button>
        </form>

        <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {state.tables.map((t) => (
            <div key={t.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xl font-extrabold text-slate-900">{t.tableNumber}</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                    t.status === 'available'
                      ? 'bg-emerald-100 text-emerald-700'
                      : t.status === 'occupied'
                      ? 'bg-orange-100 text-orange-700'
                      : 'bg-sky-100 text-sky-700'
                  }`}
                >
                  {t.status}
                </span>
              </div>
              <p className="text-xs text-slate-500">{t.location} Section • {t.capacity} Guests</p>
              <div className="flex items-center gap-2 pt-2">
                <select
                  value={t.status}
                  onChange={(e) => updateTable(t.id, { status: e.target.value as RestaurantTable['status'] })}
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white"
                >
                  <option value="available">Available</option>
                  <option value="occupied">Occupied</option>
                  <option value="reserved">Reserved</option>
                </select>
                <button
                  onClick={() => setDeleteId(t.id)}
                  className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                  title="Delete Table"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Delete Table"
        message="Remove this table from your dining floor layout?"
        confirmLabel="Remove"
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (deleteId) await removeTable(deleteId);
          setDeleteId(null);
        }}
      />
    </div>
  );
};

export const AdminReservationsPage: React.FC = () => {
  const { state, refreshAdminData, updateReservationStatus } = useAppContext();
  const [statusFilter, setStatusFilter] = useState<'all' | ReservationStatus>('all');

  useEffect(() => {
    refreshAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = state.reservations.filter((r) => statusFilter === 'all' || r.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">Table Reservations</h1>
          <p className="text-xs text-slate-500 mt-0.5">Confirm guest bookings, assign tables, and track seating.</p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
          className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold"
        >
          <option value="all">All Bookings</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="seated">Seated</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-orange-50/70 text-slate-600 uppercase font-bold">
              <tr>
                <th className="px-5 py-3.5">Guest</th>
                <th className="px-5 py-3.5">Date &amp; Time</th>
                <th className="px-5 py-3.5">Party</th>
                <th className="px-5 py-3.5">Table</th>
                <th className="px-5 py-3.5">Requests</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((res) => (
                <tr key={res.id} className="hover:bg-orange-50/20">
                  <td className="px-5 py-4">
                    <div className="font-bold text-slate-900">{res.customerName}</div>
                    <div className="text-[11px] text-slate-500">{res.customerPhone}</div>
                  </td>
                  <td className="px-5 py-4 font-semibold text-slate-700">
                    {res.date} • {res.timeSlot}
                  </td>
                  <td className="px-5 py-4 font-bold">{res.guests} guests</td>
                  <td className="px-5 py-4">
                    <select
                      value={res.tableNumber || ''}
                      onChange={(e) => updateReservationStatus(res.id, res.status, e.target.value)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs"
                    >
                      <option value="">Unassigned</option>
                      {state.tables.map((t) => (
                        <option key={t.id} value={t.tableNumber}>{t.tableNumber}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-4 text-slate-500 max-w-[200px] truncate">
                    {res.specialRequests || '—'}
                  </td>
                  <td className="px-5 py-4">
                    <select
                      value={res.status}
                      onChange={(e) => updateReservationStatus(res.id, e.target.value as ReservationStatus)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white font-bold capitalize"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="seated">Seated</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const AdminCustomersPage: React.FC = () => {
  const { state, refreshAdminData } = useAppContext();
  const [search, setSearch] = useState('');

  useEffect(() => {
    refreshAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = state.customers.filter((c) => {
    const q = search.trim().toLowerCase();
    return !q || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || (c.phone || '').includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">Customer Directory</h1>
          <p className="text-xs text-slate-500 mt-0.5">Registered diners and their cumulative order spend.</p>
        </div>
        <div className="relative">
          <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers..."
            className="pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-orange-50/70 text-slate-600 uppercase font-bold">
              <tr>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Contact</th>
                <th className="px-5 py-3.5">Joined</th>
                <th className="px-5 py-3.5">Orders</th>
                <th className="px-5 py-3.5">Total Spent</th>
                <th className="px-5 py-3.5">Last Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((cust) => (
                <tr key={cust.id} className="hover:bg-orange-50/20">
                  <td className="px-5 py-4 font-bold text-slate-900">{cust.name}</td>
                  <td className="px-5 py-4">
                    <div className="text-slate-700">{cust.email}</div>
                    <div className="text-[11px] text-slate-400">{cust.phone || 'No phone'}</div>
                  </td>
                  <td className="px-5 py-4 text-slate-500">{formatDate(cust.createdAt)}</td>
                  <td className="px-5 py-4 font-bold">{cust.totalOrders}</td>
                  <td className="px-5 py-4 font-extrabold text-orange-600">{formatCurrency(cust.totalSpent)}</td>
                  <td className="px-5 py-4 text-slate-500">{formatDate(cust.lastOrderAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const AdminInventoryPage: React.FC = () => {
  const { state, refreshAdminData, addInventoryItem, updateInventoryItem, adjustInventoryStock, removeInventoryItem } = useAppContext();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Produce');
  const [quantity, setQuantity] = useState('10');
  const [unit, setUnit] = useState('kg');
  const [minThreshold, setMinThreshold] = useState('5');
  const [costPerUnit, setCostPerUnit] = useState('100');
  const [supplier, setSupplier] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    refreshAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lowStockItems = state.inventory.filter((i) => i.quantity <= i.minThreshold);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCategory('Produce');
    setQuantity('10');
    setUnit('kg');
    setMinThreshold('5');
    setCostPerUnit('100');
    setSupplier('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name,
      category,
      quantity: Number(quantity) || 0,
      unit,
      minThreshold: Number(minThreshold) || 5,
      costPerUnit: Number(costPerUnit) || 0,
      supplier,
    };
    const ok = editingId ? await updateInventoryItem(editingId, payload) : await addInventoryItem(payload);
    if (ok) resetForm();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">Inventory Management</h1>
        <p className="text-xs text-slate-500 mt-0.5">Monitor kitchen ingredient stocks, suppliers, and low-stock alerts.</p>
      </div>

      {lowStockItems.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-amber-900">
              Low Stock Alert: {lowStockItems.length} ingredient(s) need restocking
            </p>
            <p className="text-xs text-amber-700">
              {lowStockItems.map((i) => `${i.name} (${i.quantity} ${i.unit})`).join(' • ')}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-3.5">
          <h2 className="text-lg font-bold text-slate-900">{editingId ? 'Edit Stock Item' : 'Add Stock Item'}</h2>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Ingredient Name *</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Category</label>
              <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Unit</label>
              <input type="text" value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Qty</label>
              <input type="number" step="0.5" value={quantity} onChange={(e) => setQuantity(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Min Alert</label>
              <input type="number" step="0.5" value={minThreshold} onChange={(e) => setMinThreshold(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Cost/Unit</label>
              <input type="number" value={costPerUnit} onChange={(e) => setCostPerUnit(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Supplier</label>
            <input type="text" value={supplier} onChange={(e) => setSupplier(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="flex-1 py-2.5 rounded-xl bg-orange-600 text-white text-xs font-bold hover:bg-orange-700">
              {editingId ? 'Save Changes' : 'Add to Inventory'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-orange-50/70 text-slate-600 uppercase font-bold">
                <tr>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Quick Adjust</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.inventory.map((item) => {
                  const isLow = item.quantity <= item.minThreshold;
                  return (
                    <tr key={item.id} className="hover:bg-orange-50/20">
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-slate-900">{item.name}</div>
                        <div className="text-[11px] text-slate-400">{item.category} • {item.supplier || 'Direct'}</div>
                      </td>
                      <td className="px-4 py-3.5 font-extrabold text-slate-900">
                        {item.quantity} {item.unit}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${isLow ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                          {isLow ? 'Low Stock' : 'Healthy'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex gap-1.5">
                          <button onClick={() => adjustInventoryStock(item.id, -1)} className="px-2 py-1 rounded bg-slate-100 font-bold hover:bg-slate-200">-1</button>
                          <button onClick={() => adjustInventoryStock(item.id, 5)} className="px-2 py-1 rounded bg-orange-50 text-orange-700 font-bold hover:bg-orange-100">+5</button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right space-x-2">
                        <button
                          onClick={() => {
                            setEditingId(item.id);
                            setName(item.name);
                            setCategory(item.category);
                            setQuantity(String(item.quantity));
                            setUnit(item.unit);
                            setMinThreshold(String(item.minThreshold));
                            setCostPerUnit(String(item.costPerUnit));
                            setSupplier(item.supplier || '');
                          }}
                          className="text-slate-700 font-semibold hover:underline"
                        >
                          Edit
                        </button>
                        <button onClick={() => setDeleteId(item.id)} className="text-rose-600 font-semibold hover:underline">Delete</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Delete Inventory Item"
        message="Remove this ingredient from inventory tracking?"
        confirmLabel="Delete"
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (deleteId) await removeInventoryItem(deleteId);
          setDeleteId(null);
        }}
      />
    </div>
  );
};

export const AdminStaffPage: React.FC = () => {
  const { state, refreshAdminData, addStaff, updateStaff, removeStaff } = useAppContext();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('staff123');
  const [phone, setPhone] = useState('');
  const [position, setPosition] = useState('Server');
  const [shift, setShift] = useState('Full-Day');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    refreshAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await addStaff({ name, email, password, phone, position, shift });
    if (ok) {
      setName('');
      setEmail('');
      setPhone('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">Staff Management</h1>
        <p className="text-xs text-slate-500 mt-0.5">Manage restaurant staff accounts, shifts, and active status.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Register Staff Member</h2>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Full Name *</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Email *</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Temporary Password *</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Position</label>
              <input type="text" value={position} onChange={(e) => setPosition(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Shift</label>
              <select value={shift} onChange={(e) => setShift(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white">
                <option value="Morning">Morning</option>
                <option value="Evening">Evening</option>
                <option value="Full-Day">Full-Day</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Phone</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-orange-600 text-white text-xs font-bold hover:bg-orange-700">
            Create Staff Account
          </button>
        </form>

        <div className="lg:col-span-2 space-y-3">
          {state.staffList.map((member) => (
            <div key={member.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900">{member.name}</h3>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold uppercase bg-orange-100 text-orange-700">
                    {member.role}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {member.email} • {member.staffDetails?.position || 'Staff'} ({member.staffDetails?.shift || 'Full-Day'})
                </p>
              </div>
              {member.role !== 'admin' && (
                <div className="flex items-center gap-2">
                  <select
                    value={member.staffDetails?.status || 'active'}
                    onChange={(e) => updateStaff(member.id, { status: e.target.value })}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white"
                  >
                    <option value="active">Active</option>
                    <option value="on-leave">On Leave</option>
                    <option value="inactive">Inactive</option>
                  </select>
                  <button
                    onClick={() => setDeleteId(member.id)}
                    className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-bold"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Remove Staff Account"
        message="Are you sure you want to remove this staff member?"
        confirmLabel="Remove"
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (deleteId) await removeStaff(deleteId);
          setDeleteId(null);
        }}
      />
    </div>
  );
};

export const AdminReportsPage: React.FC = () => {
  const { state, refreshAdminData } = useAppContext();

  useEffect(() => {
    refreshAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const analytics = state.analytics;

  const exportOrdersCsv = () => {
    const headers = ['OrderNumber', 'Date', 'Customer', 'OrderType', 'Table', 'Subtotal', 'Discount', 'Tax', 'Total', 'PaymentMethod', 'PaymentStatus', 'Status'];
    const rows = state.orders.map((o) => [
      o.orderNumber,
      new Date(o.createdAt).toISOString(),
      `"${o.customerName.replace(/"/g, '""')}"`,
      o.orderType,
      o.tableNumber || '',
      o.subtotal,
      o.discount,
      o.tax,
      o.total,
      o.paymentMethod,
      o.paymentStatus,
      o.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `manna-orders-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">Reports &amp; Analytics</h1>
          <p className="text-xs text-slate-500 mt-0.5">Comprehensive revenue breakdown by period, payment channel, and order type.</p>
        </div>
        <button
          onClick={exportOrdersCsv}
          className="px-5 py-2.5 rounded-xl bg-orange-600 text-white text-xs font-bold hover:bg-orange-700 shadow-sm shadow-orange-200"
        >
          Export Orders CSV
        </button>
      </div>

      <SalesChart
        daily={analytics?.salesSeries.daily || []}
        weekly={analytics?.salesSeries.weekly || []}
        monthly={analytics?.salesSeries.monthly || []}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Payment Method Breakdown</h3>
          <div className="space-y-3">
            {(analytics?.paymentBreakdown || []).map((pm) => (
              <div key={pm.method} className="p-3.5 rounded-xl bg-orange-50/50 border border-orange-100 flex items-center justify-between">
                <div>
                  <span className="font-bold text-sm uppercase text-slate-900">{pm.method}</span>
                  <span className="block text-xs text-slate-500">{pm.count} orders</span>
                </div>
                <span className="font-extrabold text-orange-600">{formatCurrency(pm.revenue)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Dine-In vs Take-Out Performance</h3>
          <div className="space-y-3">
            {(analytics?.orderTypeBreakdown || []).map((ot) => (
              <div key={ot.type} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="font-bold text-sm capitalize text-slate-900">{ot.type.replace('-', ' ')}</span>
                  <span className="block text-xs text-slate-500">{ot.count} orders</span>
                </div>
                <span className="font-extrabold text-slate-900">{formatCurrency(ot.revenue)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};


export const AdminSettingsPage: React.FC = () => {
  const { state, updateSettings } = useAppContext();
  const s = state.settings;

  const [restaurantName, setRestaurantName] = useState(s?.restaurantName || 'The Manna Restaurant');
  const [tagline, setTagline] = useState(s?.tagline || 'Where Every Meal Feels Divine');
  const [address, setAddress] = useState(s?.address || '');
  const [phone, setPhone] = useState(s?.phone || '');
  const [email, setEmail] = useState(s?.email || '');
  const [gstin, setGstin] = useState(s?.gstin || '');
  const [taxRatePercent, setTaxRatePercent] = useState(String(s?.taxRatePercent ?? 5));
  const [weekdayHours, setWeekdayHours] = useState(s?.weekdayHours || '11:00 AM – 11:00 PM');
  const [weekendHours, setWeekendHours] = useState(s?.weekendHours || '10:00 AM – 11:45 PM');
  const [acceptingOrders, setAcceptingOrders] = useState(s?.acceptingOrders ?? true);
  const [acceptingReservations, setAcceptingReservations] = useState(s?.acceptingReservations ?? true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!s) return;
    setRestaurantName(s.restaurantName);
    setTagline(s.tagline);
    setAddress(s.address);
    setPhone(s.phone);
    setEmail(s.email);
    setGstin(s.gstin);
    setTaxRatePercent(String(s.taxRatePercent));
    setWeekdayHours(s.weekdayHours);
    setWeekendHours(s.weekendHours);
    setAcceptingOrders(s.acceptingOrders);
    setAcceptingReservations(s.acceptingReservations);
  }, [s]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await updateSettings({
      restaurantName,
      tagline,
      address,
      phone,
      email,
      gstin,
      taxRatePercent: Number(taxRatePercent) || 0,
      weekdayHours,
      weekendHours,
      acceptingOrders,
      acceptingReservations,
    });
    setSaving(false);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">Restaurant Settings</h1>
        <p className="text-xs text-slate-500 mt-0.5">Configure business profile, GST tax rate, hours, and service availability.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Restaurant Name *</label>
            <input type="text" value={restaurantName} onChange={(e) => setRestaurantName(e.target.value)} required className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Tagline</label>
            <input type="text" value={tagline} onChange={(e) => setTagline(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Phone</label>
            <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">GSTIN</label>
            <input type="text" value={gstin} onChange={(e) => setGstin(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">Address</label>
          <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Tax Rate (GST %)</label>
            <input type="number" step="0.5" min="0" max="30" value={taxRatePercent} onChange={(e) => setTaxRatePercent(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Weekday Hours</label>
            <input type="text" value={weekdayHours} onChange={(e) => setWeekdayHours(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Weekend Hours</label>
            <input type="text" value={weekendHours} onChange={(e) => setWeekendHours(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2 border-t border-slate-100">
          <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-700 cursor-pointer">
            <input type="checkbox" checked={acceptingOrders} onChange={(e) => setAcceptingOrders(e.target.checked)} className="accent-orange-600 w-4 h-4" />
            Accepting Online &amp; Table Orders
          </label>
          <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-700 cursor-pointer">
            <input type="checkbox" checked={acceptingReservations} onChange={(e) => setAcceptingReservations(e.target.checked)} className="accent-orange-600 w-4 h-4" />
            Accepting Table Reservations
          </label>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-7 py-3 rounded-xl bg-orange-600 text-white text-sm font-semibold hover:bg-orange-700 shadow-sm shadow-orange-200 disabled:opacity-60"
          >
            {saving ? 'Saving Settings...' : 'Save Restaurant Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};
