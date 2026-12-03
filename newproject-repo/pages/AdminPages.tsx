import React, { useEffect, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { SalesChart } from '../components/SalesCharts';
import InvoiceModal from '../components/InvoiceModal';
import ConfirmModal from '../components/ConfirmModal';
import type { Category, MenuItem, Order, OrderStatus, PaymentStatus } from '../types';
import { formatCurrency, formatDateTime, handleImageError } from '../utils/format';
import {
  CurrencyIcon,
  ShoppingBagIcon,
  UsersIcon,
  UtensilsIcon,
  ClockIcon,
  CheckCircleIcon,
  PrinterIcon,
  SearchIcon,
  PlusIcon,
  EditIcon,
  TrashIcon,
} from '../components/Icons';

export const AdminDashboardPage: React.FC = () => {
  const { state, refreshAdminData } = useAppContext();
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  useEffect(() => {
    refreshAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const analytics = state.analytics;
  const kpis = analytics?.kpis || {
    totalRevenue: state.orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0),
    totalOrders: state.orders.length,
    pendingOrders: state.orders.filter((o) => o.status === 'pending').length,
    preparingOrders: state.orders.filter((o) => o.status === 'preparing').length,
    readyOrders: state.orders.filter((o) => o.status === 'ready').length,
    completedOrders: state.orders.filter((o) => o.status === 'completed').length,
    cancelledOrders: state.orders.filter((o) => o.status === 'cancelled').length,
    totalCustomers: state.customers.length,
    totalMenuItems: state.menuItems.length,
    averageOrderValue: 0,
  };

  const kpiCards = [
    { label: 'Total Revenue', value: formatCurrency(kpis.totalRevenue), sub: `Avg ${formatCurrency(kpis.averageOrderValue)} / order`, icon: CurrencyIcon, accent: 'bg-orange-100 text-orange-600' },
    { label: 'Total Orders', value: String(kpis.totalOrders), sub: `${kpis.preparingOrders + kpis.readyOrders} in kitchen`, icon: ShoppingBagIcon, accent: 'bg-sky-100 text-sky-600' },
    { label: 'Pending Orders', value: String(kpis.pendingOrders), sub: 'Awaiting preparation', icon: ClockIcon, accent: 'bg-amber-100 text-amber-600' },
    { label: 'Completed Orders', value: String(kpis.completedOrders), sub: 'Fulfilled & served', icon: CheckCircleIcon, accent: 'bg-emerald-100 text-emerald-600' },
    { label: 'Total Customers', value: String(kpis.totalCustomers), sub: 'Registered guests', icon: UsersIcon, accent: 'bg-purple-100 text-purple-600' },
    { label: 'Menu Items', value: String(kpis.totalMenuItems), sub: `${state.categories.length} categories`, icon: UtensilsIcon, accent: 'bg-rose-100 text-rose-600' },
  ];

  const popularItems = analytics?.popularItems || [];
  const maxPopQty = Math.max(...popularItems.map((i) => i.quantity), 1);
  const categoryBreakdown = analytics?.categoryBreakdown || [];
  const totalCatRev = Math.max(categoryBreakdown.reduce((s, c) => s + c.revenue, 0), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">Dashboard Overview</h1>
          <p className="text-xs text-slate-500 mt-0.5">Live restaurant performance, sales trends &amp; popular dishes.</p>
        </div>
        <button
          onClick={() => refreshAdminData()}
          className="px-4 py-2 rounded-xl bg-white border border-orange-200 text-orange-600 text-xs font-bold hover:bg-orange-50 transition-colors"
        >
          Sync Live Data
        </button>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center justify-between hover:border-orange-200 transition-colors">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{card.label}</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">{card.value}</p>
                <p className="text-xs text-slate-500 mt-1">{card.sub}</p>
              </div>
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${card.accent}`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts & Popular Items */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SalesChart
            daily={analytics?.salesSeries.daily || []}
            weekly={analytics?.salesSeries.weekly || []}
            monthly={analytics?.salesSeries.monthly || []}
          />
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-1">Popular Food Items</h3>
          <p className="text-xs text-slate-500 mb-5">Top-selling dishes by order volume</p>
          {popularItems.length === 0 ? (
            <p className="text-sm text-slate-400">No order data yet.</p>
          ) : (
            <div className="space-y-4">
              {popularItems.map((item) => (
                <div key={item.name}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-slate-800 truncate pr-2">{item.name}</span>
                    <span className="text-orange-600 flex-shrink-0">{item.quantity} sold</span>
                  </div>
                  <div className="h-2 rounded-full bg-orange-50 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-orange-500 to-orange-600"
                      style={{ width: `${Math.round((item.quantity / maxPopQty) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders & Category Revenue */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Recent Orders</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase">
                  <th className="py-2.5 pr-3">Order #</th>
                  <th className="py-2.5 pr-3">Customer</th>
                  <th className="py-2.5 pr-3">Type</th>
                  <th className="py-2.5 pr-3">Total</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Bill</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.orders.slice(0, 6).map((order) => (
                  <tr key={order.id} className="hover:bg-orange-50/30">
                    <td className="py-3 pr-3 font-bold text-slate-900">{order.orderNumber}</td>
                    <td className="py-3 pr-3 text-slate-600">{order.customerName}</td>
                    <td className="py-3 pr-3 capitalize text-slate-600">
                      {order.orderType} {order.tableNumber ? `(${order.tableNumber})` : ''}
                    </td>
                    <td className="py-3 pr-3 font-bold text-slate-900">{formatCurrency(order.total)}</td>
                    <td className="py-3 pr-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize bg-orange-100 text-orange-700">
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => setInvoiceOrder(order)}
                        className="text-orange-600 font-semibold hover:underline"
                      >
                        Invoice
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-1">Revenue by Category</h3>
          <p className="text-xs text-slate-500 mb-5">Contribution across menu sections</p>
          <div className="space-y-3.5">
            {categoryBreakdown.map((cat) => {
              const pct = Math.round((cat.revenue / totalCatRev) * 100);
              return (
                <div key={cat.category} className="p-3 rounded-xl bg-orange-50/60 border border-orange-100">
                  <div className="flex justify-between text-xs font-bold text-slate-800">
                    <span>{cat.category}</span>
                    <span className="text-orange-600">{formatCurrency(cat.revenue)}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                    <span>{cat.count} items sold</span>
                    <span>{pct}% share</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {invoiceOrder && <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />}
    </div>
  );
};

export const AdminMenuPage: React.FC = () => {
  const {
    state,
    addMenuItem,
    updateMenuItem,
    toggleMenuAvailability,
    removeMenuItem,
    addCategory,
    updateCategory,
    removeCategory,
    showToast,
  } = useAppContext();

  const [tab, setTab] = useState<'items' | 'categories'>('items');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');

  // Menu Item Form
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [prepTimeMins, setPrepTimeMins] = useState('15');
  const [isVeg, setIsVeg] = useState(true);
  const [isAvailable, setIsAvailable] = useState(true);
  const [imageUrl, setImageUrl] = useState('');
  const [savingItem, setSavingItem] = useState(false);

  // Category Form
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catOrder, setCatOrder] = useState('0');

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'item' | 'cat'; id: string; label: string } | null>(null);

  useEffect(() => {
    if (editingItem) {
      setName(editingItem.name);
      setDescription(editingItem.description);
      setPrice(String(editingItem.price));
      setCategory(editingItem.category);
      setPrepTimeMins(String(editingItem.prepTimeMins || 15));
      setIsVeg(editingItem.isVeg);
      setIsAvailable(editingItem.isAvailable);
      setImageUrl(editingItem.imageUrl);
    }
  }, [editingItem]);

  useEffect(() => {
    if (!category && state.categories.length > 0 && !editingItem) {
      setCategory(state.categories[0].name);
    }
  }, [state.categories, category, editingItem]);

  const resetItemForm = () => {
    setEditingItem(null);
    setName('');
    setDescription('');
    setPrice('');
    setCategory(state.categories[0]?.name || '');
    setPrepTimeMins('15');
    setIsVeg(true);
    setIsAvailable(true);
    setImageUrl('');
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleItemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price || !category.trim()) {
      showToast('Please complete all required menu fields.', 'error');
      return;
    }
    setSavingItem(true);
    const payload = {
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      category: category.trim(),
      prepTimeMins: Number(prepTimeMins) || 15,
      isVeg,
      isAvailable,
      imageUrl: imageUrl.trim() || '/images/food-fallback.svg',
    };
    const ok = editingItem
      ? await updateMenuItem(editingItem.id, payload)
      : await addMenuItem(payload);
    setSavingItem(false);
    if (ok) resetItemForm();
  };

  const handleCatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const ok = editingCat
      ? await updateCategory(editingCat.id, { name: catName, description: catDesc, displayOrder: Number(catOrder) || 0 })
      : await addCategory({ name: catName, description: catDesc, displayOrder: Number(catOrder) || 0 });
    if (ok) {
      setEditingCat(null);
      setCatName('');
      setCatDesc('');
      setCatOrder('0');
    }
  };

  const filteredItems = state.menuItems.filter((item) => {
    const matchCat = catFilter === 'All' || item.category === catFilter;
    const matchSearch = !search || item.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">Menu &amp; Categories</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage dishes, pricing, stock availability, and menu categories.</p>
        </div>
        <div className="inline-flex rounded-xl bg-white p-1 border border-slate-200">
          <button
            onClick={() => setTab('items')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              tab === 'items' ? 'bg-orange-600 text-white' : 'text-slate-600'
            }`}
          >
            Food Items ({state.menuItems.length})
          </button>
          <button
            onClick={() => setTab('categories')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              tab === 'categories' ? 'bg-orange-600 text-white' : 'text-slate-600'
            }`}
          >
            Categories ({state.categories.length})
          </button>
        </div>
      </div>

      {tab === 'items' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Add/Edit Item Form */}
          <form onSubmit={handleItemSubmit} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              {editingItem ? 'Edit Food Item' : 'Add New Food Item'}
            </h2>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Dish Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Description *</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Price (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Prep Mins</label>
                <input
                  type="number"
                  min="1"
                  value={prepTimeMins}
                  onChange={(e) => setPrepTimeMins(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-orange-500"
              >
                {state.categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-5 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={isVeg} onChange={(e) => setIsVeg(e.target.checked)} className="accent-emerald-600" />
                Vegetarian
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={isAvailable} onChange={(e) => setIsAvailable(e.target.checked)} className="accent-orange-600" />
                Available
              </label>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Image URL or Upload</label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/images/pizza.jpg or https://..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs mb-2 focus:outline-none focus:border-orange-500"
              />
              <input
                type="file"
                accept="image/*"
                onChange={handleImageFile}
                className="block w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-orange-50 file:text-orange-700 file:font-semibold"
              />
              {imageUrl && (
                <img src={imageUrl} alt="Preview" onError={handleImageError} className="mt-3 w-full h-32 object-cover rounded-xl border border-slate-100" />
              )}
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={savingItem}
                className="flex-1 py-2.5 rounded-xl bg-orange-600 text-white text-xs font-bold hover:bg-orange-700 disabled:opacity-60"
              >
                {savingItem ? 'Saving...' : editingItem ? 'Update Item' : 'Add Item'}
              </button>
              {editingItem && (
                <button
                  type="button"
                  onClick={resetItemForm}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Items List */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
            <div className="flex flex-wrap gap-3 justify-between items-center">
              <div className="relative flex-1 min-w-[200px]">
                <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search menu items..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-orange-500"
                />
              </div>
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
              >
                <option value="All">All Categories</option>
                {state.categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredItems.map((item) => (
                <div key={item.id} className="rounded-2xl border border-slate-100 p-4 flex gap-3.5 hover:border-orange-200 transition-colors">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    onError={handleImageError}
                    className="w-20 h-20 rounded-xl object-cover bg-orange-50 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-sm text-slate-900 truncate">{item.name}</h3>
                      <span className="font-extrabold text-sm text-orange-600">{formatCurrency(item.price)}</span>
                    </div>
                    <p className="text-[11px] text-slate-500">{item.category} • {item.isVeg ? 'Veg' : 'Non-Veg'}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-3">
                      <button
                        onClick={() => toggleMenuAvailability(item.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                          item.isAvailable
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {item.isAvailable ? 'In Stock' : 'Sold Out'}
                      </button>
                      <button
                        onClick={() => setEditingItem(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-semibold hover:bg-slate-200"
                      >
                        <EditIcon className="w-3 h-3" /> Edit
                      </button>
                      <button
                        onClick={() => setDeleteTarget({ type: 'item', id: item.id, label: item.name })}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 text-[11px] font-semibold hover:bg-rose-100"
                      >
                        <TrashIcon className="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <form onSubmit={handleCatSubmit} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              {editingCat ? 'Edit Category' : 'Add Category'}
            </h2>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Category Name *</label>
              <input
                type="text"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                required
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Description</label>
              <textarea
                rows={2}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Display Order</label>
              <input
                type="number"
                value={catOrder}
                onChange={(e) => setCatOrder(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2.5 rounded-xl bg-orange-600 text-white text-xs font-bold">
                {editingCat ? 'Update Category' : 'Create Category'}
              </button>
              {editingCat && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCat(null);
                    setCatName('');
                    setCatDesc('');
                    setCatOrder('0');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-3">
            {state.categories.map((cat) => (
              <div key={cat.id} className="p-4 rounded-xl border border-slate-100 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-slate-900">{cat.name}</h3>
                  <p className="text-xs text-slate-500">{cat.description || 'No description'} • {cat.itemCount || 0} dishes</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditingCat(cat);
                      setCatName(cat.name);
                      setCatDesc(cat.description || '');
                      setCatOrder(String(cat.displayOrder || 0));
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteTarget({ type: 'cat', id: cat.id, label: cat.name })}
                    className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.type === 'cat' ? 'Category' : 'Menu Item'}`}
        message={`Are you sure you want to permanently remove "${deleteTarget?.label}"?`}
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          if (deleteTarget.type === 'item') await removeMenuItem(deleteTarget.id);
          else await removeCategory(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};

export const AdminOrdersPage: React.FC = () => {
  const { state, refreshAdminData, updateOrderStatus, updatePaymentStatus } = useAppContext();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  useEffect(() => {
    refreshAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = state.orders.filter((o) => {
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      o.orderNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      (o.tableNumber || '').toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">Orders &amp; Billing</h1>
          <p className="text-xs text-slate-500 mt-0.5">Track order status, manage payment collection, and print tax invoices.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order #, guest, table..."
              className="pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs focus:outline-none focus:border-orange-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="preparing">Preparing</option>
            <option value="ready">Ready</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-orange-50/70 text-slate-600 uppercase font-bold">
              <tr>
                <th className="px-5 py-3.5">Order #</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Customer &amp; Table</th>
                <th className="px-5 py-3.5">Items</th>
                <th className="px-5 py-3.5">Total</th>
                <th className="px-5 py-3.5">Payment</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-orange-50/20">
                  <td className="px-5 py-4 font-bold text-slate-900 whitespace-nowrap">{order.orderNumber}</td>
                  <td className="px-5 py-4 text-slate-500 whitespace-nowrap">{formatDateTime(order.createdAt)}</td>
                  <td className="px-5 py-4">
                    <div className="font-semibold text-slate-800">{order.customerName}</div>
                    <div className="text-[11px] text-slate-400 capitalize">
                      {order.orderType} {order.tableNumber ? `• ${order.tableNumber}` : ''}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {order.items.reduce((s, i) => s + i.quantity, 0)} items
                  </td>
                  <td className="px-5 py-4 font-extrabold text-slate-900">{formatCurrency(order.total)}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5">
                      <span className="uppercase text-[10px] font-bold text-slate-400">{order.paymentMethod}</span>
                      <select
                        value={order.paymentStatus}
                        onChange={(e) => updatePaymentStatus(order.id, e.target.value as PaymentStatus)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-bold border ${
                          order.paymentStatus === 'paid'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : order.paymentStatus === 'refunded'
                            ? 'bg-rose-50 border-rose-200 text-rose-700'
                            : 'bg-amber-50 border-amber-200 text-amber-700'
                        }`}
                      >
                        <option value="pending">Pending</option>
                        <option value="paid">Paid</option>
                        <option value="refunded">Refunded</option>
                      </select>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-bold capitalize"
                    >
                      <option value="pending">Pending</option>
                      <option value="preparing">Preparing</option>
                      <option value="ready">Ready</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => setInvoiceOrder(order)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-orange-50 text-orange-700 font-bold hover:bg-orange-100"
                    >
                      <PrinterIcon className="w-3.5 h-3.5" />
                      Bill
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {invoiceOrder && <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />}
    </div>
  );
};

export const AdminDealsPage: React.FC = () => {
  const { state, addDeal, updateDeal, toggleDeal, removeDeal } = useAppContext();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [code, setCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState('15');
  const [minOrderAmount, setMinOrderAmount] = useState('300');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setCode('');
    setDiscountPercent('15');
    setMinOrderAmount('300');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title,
      description,
      code: code.toUpperCase(),
      discountPercent: Number(discountPercent) || 10,
      minOrderAmount: Number(minOrderAmount) || 0,
      isActive: true,
    };
    const ok = editingId ? await updateDeal(editingId, payload) : await addDeal(payload);
    if (ok) resetForm();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">Deals &amp; Promo Codes</h1>
        <p className="text-xs text-slate-500 mt-0.5">Create and edit discount codes customers can apply at checkout.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">{editingId ? 'Edit Promo Deal' : 'Create New Promo'}</h2>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Offer Title *</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" placeholder="Weekend Feast" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Promo Code *</label>
            <input type="text" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} required className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-bold uppercase" placeholder="MANNA20" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Discount % *</label>
              <input type="number" min="1" max="90" value={discountPercent} onChange={(e) => setDiscountPercent(e.target.value)} required className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Min Order (₹)</label>
              <input type="number" min="0" value={minOrderAmount} onChange={(e) => setMinOrderAmount(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Description *</label>
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} required className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-orange-600 text-white text-xs font-bold hover:bg-orange-700">
              <PlusIcon className="w-4 h-4" /> {editingId ? 'Save Deal' : 'Publish Deal'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-2 space-y-3">
          {state.deals.map((deal) => (
            <div key={deal.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-orange-600 text-white text-xs font-extrabold">{deal.code}</span>
                  <h3 className="font-bold text-slate-900">{deal.title}</h3>
                  <span className="text-xs font-bold text-emerald-600">{deal.discountPercent}% OFF</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">{deal.description} (Min: {formatCurrency(deal.minOrderAmount)})</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setEditingId(deal.id);
                    setTitle(deal.title);
                    setDescription(deal.description);
                    setCode(deal.code);
                    setDiscountPercent(String(deal.discountPercent));
                    setMinOrderAmount(String(deal.minOrderAmount));
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold"
                >
                  Edit
                </button>
                <button
                  onClick={() => toggleDeal(deal.id, !deal.isActive)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                    deal.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {deal.isActive ? 'Active' : 'Paused'}
                </button>
                <button
                  onClick={() => setDeleteId(deal.id)}
                  className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-bold"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Delete Promo Deal"
        message="Are you sure you want to delete this promotional offer?"
        confirmLabel="Delete"
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (deleteId) await removeDeal(deleteId);
          setDeleteId(null);
        }}
      />
    </div>
  );
};

export {
  AdminTablesPage,
  AdminReservationsPage,
  AdminCustomersPage,
  AdminInventoryPage,
  AdminStaffPage,
  AdminReportsPage,
  AdminSettingsPage,
} from './AdminOperationsPages';
