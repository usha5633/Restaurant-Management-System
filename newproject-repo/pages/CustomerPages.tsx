import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import MenuItemCard from '../components/MenuItemCard';
import Card from '../components/Card';
import InvoiceModal from '../components/InvoiceModal';
import { useNavigate, Link, useLocation, Navigate, useParams } from 'react-router-dom';
import type { MenuItem, Order, PaymentMethod, Deal } from '../types';
import { formatCurrency, formatDateTime, handleImageError } from '../utils/format';
import {
  SearchIcon,
  ClockIcon,
  CloseIcon,
  PlusIcon,
  CheckCircleIcon,
  PrinterIcon,
  CalendarIcon,
  TagIcon,
  UtensilsIcon,
} from '../components/Icons';

const TAX_RATE = 0.05;

export const HomePage: React.FC = () => {
  const { state } = useAppContext();
  const navigate = useNavigate();
  const activeDeals = state.deals.filter((d) => d.isActive);
  const featuredItems = state.menuItems.filter((i) => i.isAvailable).slice(0, 3);

  const showcaseCategories = [
    {
      title: 'Appetizers & Chaat',
      image: '/images/papdichaat.jpg',
      description: 'Crisp street chaats & zesty starters to awaken your palate.',
    },
    {
      title: 'Main Courses',
      image: '/images/spicypaneermasala.jpg',
      description: 'Rich slow-simmered curries & aromatic basmati platters.',
    },
    {
      title: 'Pizza & Pasta',
      image: '/images/pizza.jpg',
      description: 'Wood-fired artisan pizzas & velvety creamy Italian pastas.',
    },
    {
      title: 'Desserts',
      image: '/images/gulabjamun.jpg',
      description: 'Warm saffron gulab jamuns & indulgent house confections.',
    },
  ];

  return (
    <div className="bg-brand-light">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-white via-orange-50/70 to-orange-100/70 border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100 text-orange-700 text-xs font-bold uppercase tracking-wider mb-5">
              <UtensilsIcon className="w-3.5 h-3.5" />
              Freshly Crafted Daily • Dine-In &amp; Take-Out
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-serif text-slate-900 leading-tight mb-5">
              Where Every Meal Feels <span className="text-orange-600">Divine</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 max-w-xl mb-8 leading-relaxed">
              Experience handcrafted Indian classics and wood-fired Italian favorites in a warm, welcoming setting. Order directly to your table or reserve a spot for tonight.
            </p>
            <div className="flex flex-wrap gap-3.5">
              <button
                onClick={() => navigate('/menu')}
                className="px-7 py-3.5 rounded-xl bg-orange-600 text-white font-semibold text-sm hover:bg-orange-700 shadow-lg shadow-orange-200 transition-all active:scale-95"
              >
                Explore Full Menu
              </button>
              <button
                onClick={() => navigate('/reservations')}
                className="px-7 py-3.5 rounded-xl bg-white text-slate-900 border border-orange-200 font-semibold text-sm hover:bg-orange-50 transition-all"
              >
                Book a Table
              </button>
            </div>

            <div className="grid grid-cols-3 gap-6 mt-10 pt-8 border-t border-orange-200/70 max-w-md">
              <div>
                <p className="text-2xl font-extrabold text-slate-900">4.9 ★</p>
                <p className="text-xs text-slate-500">Guest Rating</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-slate-900">15 min</p>
                <p className="text-xs text-slate-500">Avg. Prep Time</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-slate-900">{state.menuItems.length}+</p>
                <p className="text-xs text-slate-500">Signature Dishes</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <img
                src="/images/palakpaneer.jpg"
                alt="Palak Paneer Royale"
                onError={handleImageError}
                className="w-full h-48 sm:h-56 object-cover rounded-3xl shadow-lg"
              />
              <img
                src="/images/salad.jpg"
                alt="Mediterranean Salad"
                onError={handleImageError}
                className="w-full h-36 sm:h-40 object-cover rounded-3xl shadow-md"
              />
            </div>
            <div className="space-y-4 pt-6">
              <img
                src="/images/pizza.jpg"
                alt="Artisan Margherita Pizza"
                onError={handleImageError}
                className="w-full h-36 sm:h-40 object-cover rounded-3xl shadow-md"
              />
              <img
                src="/images/gulabjamun.jpg"
                alt="Warm Gulab Jamun"
                onError={handleImageError}
                className="w-full h-48 sm:h-56 object-cover rounded-3xl shadow-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Active Deals Banner */}
      {activeDeals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {activeDeals.slice(0, 3).map((deal) => (
              <div
                key={deal.id}
                className="bg-white rounded-2xl border border-orange-200 p-4 shadow-md flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center flex-shrink-0">
                    <TagIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{deal.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{deal.description}</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-orange-600 text-white text-[11px] font-extrabold tracking-wider flex-shrink-0">
                  {deal.code}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Categories Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">Curated Sections</span>
            <h2 className="text-3xl font-serif font-bold text-slate-900 mt-1">Explore By Category</h2>
          </div>
          <Link to="/menu" className="text-sm font-semibold text-orange-600 hover:text-orange-700">
            View Entire Menu &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {showcaseCategories.map((cat) => (
            <Card
              key={cat.title}
              backgroundImage={cat.image}
              title={cat.title}
              description={cat.description}
              onClick={() => navigate(`/menu?category=${encodeURIComponent(cat.title)}`)}
            />
          ))}
        </div>
      </section>

      {/* Featured Dishes */}
      {featuredItems.length > 0 && (
        <section className="bg-orange-50/50 border-y border-orange-100 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs font-bold uppercase tracking-widest text-orange-600">Chef&apos;s Picks</span>
              <h2 className="text-3xl font-serif font-bold text-slate-900 mt-1">Popular Right Now</h2>
              <p className="text-sm text-slate-500 mt-2">
                Handpicked guest favorites prepared fresh to order in our kitchen.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {featuredItems.map((item) => (
                <MenuItemCard key={item.id} item={item} onSelect={() => navigate('/menu')} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Restaurant Info / Visit Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-3xl border border-orange-100 shadow-sm p-8 sm:p-12 grid md:grid-cols-3 gap-8 items-center">
          <div className="md:col-span-2">
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">Visit The Manna</span>
            <h2 className="text-3xl font-serif font-bold text-slate-900 mt-1 mb-3">
              Reserve Your Table for Lunch or Candlelit Dinner
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed max-w-xl mb-6">
              Located at 42 Culinary Square, Indiranagar. Whether it&apos;s an intimate dinner for two by the window or a family celebration in our VIP dining room, we prepare every table with care.
            </p>
            <div className="flex flex-wrap gap-6 text-xs text-slate-600">
              <div>
                <span className="font-bold text-slate-900 block">Weekdays</span>
                11:00 AM – 11:00 PM
              </div>
              <div>
                <span className="font-bold text-slate-900 block">Weekends</span>
                10:00 AM – 11:45 PM
              </div>
              <div>
                <span className="font-bold text-slate-900 block">Reservations Desk</span>
                +91 80 4123 9000
              </div>
            </div>
          </div>
          <div className="flex md:justify-end">
            <Link
              to="/reservations"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-orange-600 text-white font-semibold text-sm hover:bg-orange-700 shadow-lg shadow-orange-200 transition-all"
            >
              <CalendarIcon className="w-5 h-5" />
              Book a Table Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <span className="text-xs font-bold uppercase tracking-widest text-orange-600">Our Heritage</span>
        <h1 className="text-4xl sm:text-5xl font-bold font-serif text-slate-900 mt-2 mb-4">
          About The Manna Restaurant
        </h1>
        <p className="text-slate-500 max-w-2xl mx-auto">
          Founded in 2023 on a simple promise: authentic flavors, locally sourced ingredients, and warm hospitality.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-orange-100 shadow-sm p-8 sm:p-10 space-y-6 text-slate-700 leading-relaxed mb-10">
        <p>
          Our name is inspired by the idea of divine nourishment, and we strive to make every dish a memorable delight. From crispy street-style chaats and slow-simmered paneer curries to wood-fired sourdough pizzas, every plate is crafted fresh when you order.
        </p>
        <p>
          We partner directly with local organic farms and artisan dairies to guarantee vibrant ingredients without compromise. Our kitchen team blends heritage Indian recipes with contemporary Continental technique.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-6">
        <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
          <h3 className="font-bold text-slate-900 mb-1">Location</h3>
          <p className="text-sm text-slate-600">42 Culinary Square, 100 Feet Road, Indiranagar, Bengaluru 560038</p>
        </div>
        <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
          <h3 className="font-bold text-slate-900 mb-1">Opening Hours</h3>
          <p className="text-sm text-slate-600">Mon–Fri: 11 AM – 11 PM<br />Sat–Sun: 10 AM – 11:45 PM</p>
        </div>
        <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
          <h3 className="font-bold text-slate-900 mb-1">Contact</h3>
          <p className="text-sm text-slate-600">hello@mannarestaurant.com<br />+91 80 4123 9000</p>
        </div>
      </div>
    </div>
  );
};

export const MenuPage: React.FC = () => {
  const { state, dispatch, showToast } = useAppContext();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialCategory = queryParams.get('category') || 'All';

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [vegOnly, setVegOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc'>('popular');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [detailQty, setDetailQty] = useState(1);

  const categoryNames = useMemo(() => {
    const fromCategories = state.categories.filter((c) => c.isActive).map((c) => c.name);
    const fromItems = state.menuItems.map((i) => i.category);
    return ['All', ...Array.from(new Set([...fromCategories, ...fromItems]))];
  }, [state.categories, state.menuItems]);

  const filteredItems = useMemo(() => {
    return state.menuItems
      .filter((item) => {
        const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
        const matchesVeg = !vegOnly || item.isVeg;
        const q = search.trim().toLowerCase();
        const matchesQuery =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q);
        return matchesCat && matchesVeg && matchesQuery;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        return (b.orderCount || 0) - (a.orderCount || 0);
      });
  }, [state.menuItems, selectedCategory, vegOnly, search, sortBy]);

  const openDetail = (item: MenuItem) => {
    setSelectedItem(item);
    setDetailQty(1);
  };

  const addDetailToCart = () => {
    if (!selectedItem || !selectedItem.isAvailable) return;
    dispatch({ type: 'ADD_TO_CART', payload: { item: selectedItem, quantity: detailQty } });
    showToast(`Added ${detailQty}x ${selectedItem.name} to cart`, 'success');
    setSelectedItem(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-orange-600">Fresh From Our Kitchen</span>
          <h1 className="text-3xl sm:text-4xl font-bold font-serif text-slate-900 mt-1">Our Culinary Menu</h1>
        </div>

        {/* Search + Sort */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dishes..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
            />
          </div>
          <button
            onClick={() => setVegOnly(!vegOnly)}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border transition-all ${
              vegOnly
                ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-300'
            }`}
          >
            ● Pure Veg
          </button>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:border-orange-500"
          >
            <option value="popular">Sort: Most Popular</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-8">
        {categoryNames.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? 'bg-orange-600 text-white shadow-sm shadow-orange-200'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-orange-300 hover:text-orange-600'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center">
          <p className="text-lg font-bold text-slate-800 mb-1">No matching dishes found</p>
          <p className="text-sm text-slate-500 mb-5">Try clearing your search or selecting another category.</p>
          <button
            onClick={() => {
              setSearch('');
              setSelectedCategory('All');
              setVegOnly(false);
            }}
            className="px-5 py-2.5 rounded-xl bg-orange-600 text-white text-sm font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredItems.map((item) => (
            <MenuItemCard key={item.id} item={item} onSelect={openDetail} />
          ))}
        </div>
      )}

      {/* Food Detail Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-64 bg-orange-50">
              <img
                src={selectedItem.imageUrl}
                alt={selectedItem.name}
                onError={handleImageError}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/90 text-slate-700 hover:bg-white shadow"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-orange-600 uppercase tracking-wider">{selectedItem.category}</span>
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <ClockIcon className="w-4 h-4" />
                  Prep ~{selectedItem.prepTimeMins || 15} mins
                </span>
              </div>
              <h2 className="text-2xl font-serif font-bold text-slate-900 mb-2">{selectedItem.name}</h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">{selectedItem.description}</p>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <div className="flex items-center gap-3 bg-orange-50 rounded-xl p-1 border border-orange-100">
                  <button
                    onClick={() => setDetailQty(Math.max(1, detailQty - 1))}
                    className="w-8 h-8 rounded-lg bg-white text-slate-700 font-bold hover:bg-orange-100"
                  >
                    −
                  </button>
                  <span className="w-6 text-center font-bold text-sm">{detailQty}</span>
                  <button
                    onClick={() => setDetailQty(detailQty + 1)}
                    className="w-8 h-8 rounded-lg bg-white text-slate-700 font-bold hover:bg-orange-100"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={addDetailToCart}
                  disabled={!selectedItem.isAvailable}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-orange-600 text-white text-sm font-semibold hover:bg-orange-700 disabled:opacity-50"
                >
                  <PlusIcon className="w-4 h-4" />
                  Add {formatCurrency(selectedItem.price * detailQty)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const CartPage: React.FC = () => {
  const { state, dispatch, validatePromoCode, showToast } = useAppContext();
  const navigate = useNavigate();
  const { cart, tables, user } = state;

  const [orderType, setOrderType] = useState<'dine-in' | 'take-out'>('dine-in');
  const [tableNumber, setTableNumber] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [notes, setNotes] = useState('');
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedDeal, setAppliedDeal] = useState<Deal | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [promoError, setPromoError] = useState('');

  const taxRate = (state.settings?.taxRatePercent ?? 5) / 100;
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const taxable = Math.max(0, subtotal - discountAmount);
  const tax = Math.round(taxable * taxRate * 100) / 100;
  const grandTotal = Math.round((taxable + tax) * 100) / 100;

  const handleApplyPromo = async () => {
    setPromoError('');
    const res = await validatePromoCode(promoCodeInput, subtotal);
    if (!res.ok || !res.deal) {
      setAppliedDeal(null);
      setDiscountAmount(0);
      setPromoError(res.error || 'Invalid promo code.');
      return;
    }
    setAppliedDeal(res.deal);
    setDiscountAmount(res.discountAmount || 0);
    showToast(`Promo ${res.deal.code} applied!`, 'success');
  };

  const handleProceedToPayment = () => {
    if (orderType === 'dine-in' && !tableNumber.trim()) {
      showToast('Please select or enter a table number for dine-in.', 'error');
      return;
    }
    if (!customerName.trim()) {
      showToast('Please enter your name for the order.', 'error');
      return;
    }
    navigate('/payment', {
      state: {
        cart,
        subtotal,
        discount: discountAmount,
        tax,
        total: grandTotal,
        dealCode: appliedDeal?.code || '',
        orderType,
        tableNumber: orderType === 'dine-in' ? tableNumber.trim() : '',
        roomNumber: roomNumber.trim(),
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        notes: notes.trim(),
      },
    });
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mx-auto mb-5">
          <UtensilsIcon className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-serif font-bold text-slate-900 mb-2">Your Cart is Empty</h1>
        <p className="text-slate-500 text-sm mb-6">
          Explore our menu to add delicious Indian &amp; Italian dishes to your order.
        </p>
        <Link
          to="/menu"
          className="inline-block bg-orange-600 text-white px-7 py-3 rounded-xl font-semibold text-sm hover:bg-orange-700 shadow-sm shadow-orange-200"
        >
          Browse Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-serif font-bold text-slate-900 mb-8">Your Order Cart</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left: Items & Order Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 divide-y divide-slate-100">
            {cart.map((item) => (
              <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    onError={handleImageError}
                    className="w-16 h-16 rounded-xl object-cover bg-orange-50 flex-shrink-0"
                  />
                  <div>
                    <h3 className="font-bold text-slate-900">{item.name}</h3>
                    <p className="text-xs text-slate-500">{formatCurrency(item.price)} each</p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5">
                  <div className="flex items-center gap-2 bg-orange-50 rounded-xl p-1 border border-orange-100">
                    <button
                      onClick={() => dispatch({ type: 'UPDATE_QUANTITY', payload: { id: item.id, quantity: item.quantity - 1 } })}
                      className="w-7 h-7 rounded-lg bg-white text-slate-700 font-bold hover:bg-orange-100"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      onClick={() => dispatch({ type: 'UPDATE_QUANTITY', payload: { id: item.id, quantity: item.quantity + 1 } })}
                      className="w-7 h-7 rounded-lg bg-white text-slate-700 font-bold hover:bg-orange-100"
                    >
                      +
                    </button>
                  </div>

                  <span className="font-bold text-slate-900 w-24 text-right">
                    {formatCurrency(item.price * item.quantity)}
                  </span>

                  <button
                    onClick={() => dispatch({ type: 'REMOVE_FROM_CART', payload: item.id })}
                    className="text-xs font-semibold text-rose-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Dining & Customer Details */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5">
            <h2 className="text-lg font-bold text-slate-900">Dining &amp; Guest Details</h2>

            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-orange-50 border border-orange-100 max-w-xs">
              <button
                type="button"
                onClick={() => setOrderType('dine-in')}
                className={`py-2 rounded-lg text-xs font-bold transition-all ${
                  orderType === 'dine-in' ? 'bg-orange-600 text-white shadow-sm' : 'text-slate-600'
                }`}
              >
                Dine-In
              </button>
              <button
                type="button"
                onClick={() => setOrderType('take-out')}
                className={`py-2 rounded-lg text-xs font-bold transition-all ${
                  orderType === 'take-out' ? 'bg-orange-600 text-white shadow-sm' : 'text-slate-600'
                }`}
              >
                Take-Out
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Guest Name *</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            {orderType === 'dine-in' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Select Table *</label>
                  {tables.length > 0 ? (
                    <select
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500 bg-white"
                    >
                      <option value="">Choose a table...</option>
                      {tables.map((t) => (
                        <option key={t.id} value={t.tableNumber}>
                          {t.tableNumber} — {t.location} ({t.capacity} seats) • {t.status}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      placeholder="e.g. T-03"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Room / Cabin (Optional)</label>
                  <input
                    type="text"
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    placeholder="e.g. VIP-1"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Special Kitchen Instructions (Optional)</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Less spicy, no onions, extra chutney..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>
        </div>

        {/* Right: Promo & Summary */}
        <div className="bg-white rounded-2xl border border-orange-100 shadow-sm p-6 sticky top-24 space-y-5">
          <h2 className="text-lg font-bold text-slate-900">Bill Summary</h2>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">Promo Code</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={promoCodeInput}
                onChange={(e) => setPromoCodeInput(e.target.value.toUpperCase())}
                placeholder="e.g. MANNA15"
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold uppercase focus:outline-none focus:border-orange-500"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
              >
                Apply
              </button>
            </div>
            {promoError && <p className="text-xs text-rose-600 mt-1">{promoError}</p>}
            {appliedDeal && (
              <p className="text-xs text-emerald-600 font-semibold mt-1">
                {appliedDeal.code} ({appliedDeal.discountPercent}% off) applied!
              </p>
            )}
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600 font-medium">
                <span>Promo Discount</span>
                <span>-{formatCurrency(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>GST ({state.settings?.taxRatePercent ?? 5}%)</span>
              <span>{formatCurrency(tax)}</span>
            </div>
            <div className="flex justify-between text-lg font-extrabold text-slate-900 border-t border-slate-100 pt-3">
              <span>Total Payable</span>
              <span className="text-orange-600">{formatCurrency(grandTotal)}</span>
            </div>
          </div>

          <button
            onClick={handleProceedToPayment}
            className="w-full py-3.5 rounded-xl bg-orange-600 text-white font-semibold text-sm hover:bg-orange-700 shadow-md shadow-orange-200 transition-all"
          >
            Proceed to Payment
          </button>
        </div>
      </div>
    </div>
  );
};

export const PaymentPage: React.FC = () => {
  const { placeOrder } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [idempotencyKey] = useState(() => `idem-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`);

  if (!location.state) {
    return <Navigate to="/cart" replace />;
  }

  const {
    cart,
    subtotal,
    discount,
    tax,
    total,
    dealCode,
    orderType,
    tableNumber,
    roomNumber,
    customerName,
    customerPhone,
    notes,
  } = location.state as any;

  const paymentOptions: Array<{ id: PaymentMethod; label: string; sub: string }> = [
    { id: 'upi', label: 'UPI / Google Pay / PhonePe', sub: 'Instant payment confirmation' },
    { id: 'card', label: 'Credit / Debit Card', sub: 'Visa, Mastercard, RuPay' },
    { id: 'netbanking', label: 'Net Banking', sub: 'All major Indian banks' },
    { id: 'cash', label: 'Pay Cash at Counter / Table', sub: 'Settle with our staff on delivery' },
  ];

  const handleConfirmAndPay = async () => {
    if (submitting) return;
    setError('');
    setSubmitting(true);

    const res = await placeOrder({
      items: cart,
      orderType,
      tableNumber,
      roomNumber,
      customerName,
      customerPhone,
      notes,
      paymentMethod,
      dealCode,
      idempotencyKey,
    });

    setSubmitting(false);
    if (res.ok && res.order) {
      navigate('/order-success', { state: { order: res.order }, replace: true });
    } else {
      setError(res.error || 'Unable to place order. Please try again.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-serif font-bold text-slate-900 mb-8">Confirm &amp; Pay</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">Order Summary</h2>
          <div className="space-y-3 text-sm">
            {cart.map((item: any) => (
              <div key={item.id} className="flex justify-between">
                <span className="text-slate-600">
                  {item.name} &times; {item.quantity}
                </span>
                <span className="font-semibold text-slate-900">{formatCurrency(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 mt-4 pt-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Discount ({dealCode})</span>
                <span>-{formatCurrency(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-500">
              <span>GST (5%)</span>
              <span>{formatCurrency(tax)}</span>
            </div>
            <div className="flex justify-between text-lg font-extrabold text-slate-900 pt-2 border-t border-slate-100">
              <span>Total</span>
              <span className="text-orange-600">{formatCurrency(total)}</span>
            </div>
          </div>

          <div className="mt-5 p-4 rounded-xl bg-orange-50 text-xs text-slate-700 space-y-1">
            <p><span className="font-bold">Guest:</span> {customerName}</p>
            <p><span className="font-bold">Type:</span> <span className="capitalize">{orderType.replace('-', ' ')}</span> {tableNumber ? `(${tableNumber})` : ''}</p>
            {notes && <p><span className="font-bold">Notes:</span> {notes}</p>}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Choose Payment Method</h2>
          <div className="space-y-3">
            {paymentOptions.map((opt) => {
              const selected = paymentMethod === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPaymentMethod(opt.id)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center justify-between ${
                    selected
                      ? 'border-orange-600 bg-orange-50/60'
                      : 'border-slate-100 hover:border-orange-200 bg-white'
                  }`}
                >
                  <div>
                    <p className="font-bold text-sm text-slate-900">{opt.label}</p>
                    <p className="text-xs text-slate-500">{opt.sub}</p>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selected ? 'border-orange-600 bg-orange-600' : 'border-slate-300'
                    }`}
                  >
                    {selected && <span className="w-2 h-2 rounded-full bg-white" />}
                  </span>
                </button>
              );
            })}
          </div>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <button
            onClick={handleConfirmAndPay}
            disabled={submitting}
            className="mt-6 w-full bg-orange-600 text-white py-3.5 rounded-xl font-semibold text-sm hover:bg-orange-700 shadow-md shadow-orange-200 transition-all disabled:opacity-60"
          >
            {submitting
              ? 'Placing Order...'
              : paymentMethod === 'cash'
              ? `Place Order (${formatCurrency(total)})`
              : `Confirm & Pay ${formatCurrency(total)}`}
          </button>
        </div>
      </div>
    </div>
  );
};

export const OrderSuccessPage: React.FC = () => {
  const location = useLocation();
  const order = (location.state as { order?: Order } | null)?.order || null;
  const [showInvoice, setShowInvoice] = useState(false);

  return (
    <div className="max-w-xl mx-auto px-4 py-16 text-center">
      <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-5">
        <CheckCircleIcon className="w-9 h-9" />
      </div>
      <h1 className="text-3xl font-serif font-bold text-slate-900 mb-2">Order Placed Successfully!</h1>
      {order && (
        <p className="text-sm font-bold text-orange-600 mb-3">
          Order Reference: {order.orderNumber} • Total {formatCurrency(order.total)}
        </p>
      )}
      <p className="text-slate-500 text-sm mb-8">
        Our kitchen has received your ticket and started preparing your meal fresh.
      </p>

      <div className="flex flex-wrap justify-center gap-3">
        {order && (
          <>
            <Link
              to={`/track/${order.orderNumber}`}
              className="px-6 py-3 rounded-xl bg-orange-600 text-white text-sm font-semibold hover:bg-orange-700 shadow-sm shadow-orange-200"
            >
              Track Live Status
            </Link>
            <button
              onClick={() => setShowInvoice(true)}
              className="inline-flex items-center gap-1.5 px-6 py-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-sm font-semibold hover:bg-slate-50"
            >
              <PrinterIcon className="w-4 h-4" />
              View / Print Invoice
            </button>
          </>
        )}
        <Link
          to="/menu"
          className="px-6 py-3 rounded-xl bg-orange-50 text-orange-700 text-sm font-semibold hover:bg-orange-100"
        >
          Order More
        </Link>
      </div>

      {showInvoice && <InvoiceModal order={order} onClose={() => setShowInvoice(false)} />}
    </div>
  );
};

export const OrderTrackingPage: React.FC = () => {
  const { state, trackOrder } = useAppContext();
  const { orderNumber: paramOrder } = useParams();
  const [query, setQuery] = useState(paramOrder || '');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [searching, setSearching] = useState(false);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  React.useEffect(() => {
    if (paramOrder) {
      setSearching(true);
      trackOrder(paramOrder).then((ord) => {
        setTrackedOrder(ord);
        setSearching(false);
      });
    }
  }, [paramOrder, trackOrder]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    const ord = await trackOrder(query);
    setTrackedOrder(ord);
    setSearching(false);
  };

  const steps: Array<{ key: Order['status']; label: string }> = [
    { key: 'pending', label: 'Order Received' },
    { key: 'preparing', label: 'Preparing' },
    { key: 'ready', label: 'Ready to Serve' },
    { key: 'completed', label: 'Completed' },
  ];

  const activeIdx = trackedOrder
    ? trackedOrder.status === 'cancelled'
      ? -1
      : steps.findIndex((s) => s.key === trackedOrder.status)
    : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-orange-600">Real-Time Kitchen Sync</span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 mt-1">Track Your Order</h1>
      </div>

      <form onSubmit={handleLookup} className="bg-white rounded-2xl border border-orange-100 shadow-sm p-4 flex gap-3 mb-6">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value.toUpperCase())}
          placeholder="Enter Order Number (e.g. ORD-1001)"
          className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:border-orange-500"
        />
        <button
          type="submit"
          disabled={searching}
          className="px-6 py-2.5 rounded-xl bg-orange-600 text-white text-sm font-semibold hover:bg-orange-700 disabled:opacity-60"
        >
          {searching ? 'Checking...' : 'Track'}
        </button>
      </form>

      {state.recentOrderNumbers.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-8">
          <span className="text-xs text-slate-500 font-semibold">Recent Orders:</span>
          {state.recentOrderNumbers.map((num) => (
            <button
              key={num}
              onClick={() => {
                setQuery(num);
                trackOrder(num).then(setTrackedOrder);
              }}
              className="px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-xs font-bold hover:bg-orange-100"
            >
              {num}
            </button>
          ))}
        </div>
      )}

      {trackedOrder && (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 sm:p-8 animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5 mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{trackedOrder.orderNumber}</h2>
              <p className="text-xs text-slate-500">
                Placed {formatDateTime(trackedOrder.createdAt)} • {trackedOrder.customerName}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setInvoiceOrder(trackedOrder)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orange-50 text-orange-700 text-xs font-bold hover:bg-orange-100"
              >
                <PrinterIcon className="w-4 h-4" />
                Invoice
              </button>
              <button
                onClick={() => trackOrder(trackedOrder.orderNumber).then(setTrackedOrder)}
                className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
              >
                Refresh
              </button>
            </div>
          </div>

          {trackedOrder.status === 'cancelled' ? (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold mb-6">
              This order was cancelled.
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-2 mb-8">
              {steps.map((step, idx) => {
                const done = idx <= activeIdx;
                return (
                  <div key={step.key} className="text-center">
                    <div
                      className={`h-2 rounded-full mb-2 transition-all ${
                        done ? 'bg-orange-600' : 'bg-slate-200'
                      }`}
                    />
                    <span className={`text-xs font-bold ${done ? 'text-orange-600' : 'text-slate-400'}`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-2 border-t border-slate-100 pt-4 text-sm">
            {trackedOrder.items.map((item, idx) => (
              <div key={`${item.id}-${idx}`} className="flex justify-between">
                <span className="text-slate-600">{item.name} &times; {item.quantity}</span>
                <span className="font-semibold">{formatCurrency(item.price * item.quantity)}</span>
              </div>
            ))}
            <div className="flex justify-between font-extrabold text-base pt-3 border-t border-slate-100">
              <span>Grand Total</span>
              <span className="text-orange-600">{formatCurrency(trackedOrder.total)}</span>
            </div>
          </div>
        </div>
      )}

      {invoiceOrder && <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />}
    </div>
  );
};

export const ReservationsPage: React.FC = () => {
  const { state, createReservation } = useAppContext();
  const todayStr = new Date().toISOString().split('T')[0];

  const [customerName, setCustomerName] = useState(state.user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(state.user?.phone || '');
  const [customerEmail, setCustomerEmail] = useState(state.user?.email || '');
  const [date, setDate] = useState(todayStr);
  const [timeSlot, setTimeSlot] = useState('19:30');
  const [guests, setGuests] = useState(2);
  const [tableNumber, setTableNumber] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  const timeSlots = ['12:30', '13:30', '18:30', '19:30', '20:30', '21:30'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await createReservation({
      customerName,
      customerPhone,
      customerEmail,
      date,
      timeSlot,
      guests,
      tableNumber: tableNumber || undefined,
      specialRequests,
    });
    setSubmitting(false);
    if (res.ok && res.reservation) {
      setConfirmedId(res.reservation.id);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-orange-600">Reserve Your Experience</span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 mt-1">Book a Table</h1>
        <p className="text-sm text-slate-500 mt-2">Choose your preferred time, party size, and dining area.</p>
      </div>

      {confirmedId ? (
        <div className="bg-white rounded-3xl border border-emerald-200 shadow-sm p-8 text-center animate-fade-up">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircleIcon className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-serif font-bold text-slate-900 mb-2">Reservation Requested!</h2>
          <p className="text-sm text-slate-600 mb-6">
            We have reserved a spot for <span className="font-bold">{guests} guests</span> on <span className="font-bold">{date}</span> at <span className="font-bold">{timeSlot}</span>.
          </p>
          <div className="flex justify-center gap-3">
            <button
              onClick={() => setConfirmedId(null)}
              className="px-6 py-2.5 rounded-xl bg-orange-600 text-white text-sm font-semibold hover:bg-orange-700"
            >
              Make Another Booking
            </button>
            <Link to="/menu" className="px-6 py-2.5 rounded-xl bg-orange-50 text-orange-700 text-sm font-semibold">
              Preview Menu
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-orange-100 shadow-sm p-6 sm:p-10 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Full Name *</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Phone *</label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+91 98765 43210"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Email</label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Date *</label>
              <input
                type="date"
                min={todayStr}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Guests *</label>
              <input
                type="number"
                min={1}
                max={16}
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Preferred Table (Optional)</label>
              <select
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-orange-500"
              >
                <option value="">Auto-assign best table</option>
                {state.tables
                  .filter((t) => t.capacity >= guests)
                  .map((t) => (
                    <option key={t.id} value={t.tableNumber}>
                      {t.tableNumber} ({t.location}, {t.capacity} seats)
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-2">Select Time Slot *</label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {timeSlots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTimeSlot(slot)}
                  className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                    timeSlot === slot
                      ? 'bg-orange-600 text-white border-orange-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-orange-300'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Special Requests</label>
            <textarea
              rows={2}
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              placeholder="Birthday setup, high chair, quiet corner..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-orange-600 text-white font-semibold text-sm hover:bg-orange-700 shadow-md shadow-orange-200 disabled:opacity-60"
          >
            {submitting ? 'Submitting Booking...' : 'Confirm Table Reservation'}
          </button>
        </form>
      )}
    </div>
  );
};

export const CustomerProfilePage: React.FC = () => {
  const { state, updateProfile, updateReservationStatus, dispatch, showToast } = useAppContext();
  const navigate = useNavigate();
  const [name, setName] = useState(state.user?.name || '');
  const [phone, setPhone] = useState(state.user?.phone || '');
  const [address, setAddress] = useState(state.user?.address || '');
  const [saving, setSaving] = useState(false);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  if (!state.user) {
    return <Navigate to="/login" replace />;
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await updateProfile({ name, phone, address });
    setSaving(false);
  };

  const handleReorder = (order: Order) => {
    order.items.forEach((orderItem) => {
      const menuMatch = state.menuItems.find((m) => m.id === orderItem.id);
      if (menuMatch && menuMatch.isAvailable) {
        dispatch({ type: 'ADD_TO_CART', payload: { item: menuMatch, quantity: orderItem.quantity } });
      }
    });
    showToast('Items added to your cart!', 'success');
    navigate('/cart');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-slate-900">Welcome, {state.user.name}</h1>
          <p className="text-sm text-slate-500">{state.user.email}</p>
        </div>
        <Link
          to="/menu"
          className="px-5 py-2.5 rounded-xl bg-orange-600 text-white text-sm font-semibold hover:bg-orange-700"
        >
          Order Food
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Profile Form */}
        <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Profile Information</h2>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Address</label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
          >
            {saving ? 'Saving...' : 'Update Profile'}
          </button>
        </form>

        {/* Order History & Reservations */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">My Order History</h2>
            {state.orders.length === 0 ? (
              <p className="text-sm text-slate-500">You haven&apos;t placed any orders yet.</p>
            ) : (
              <div className="space-y-3">
                {state.orders.map((order) => (
                  <div key={order.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{order.orderNumber}</span>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize bg-orange-100 text-orange-700">
                          {order.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {formatDateTime(order.createdAt)} • {order.items.length} item(s) • {formatCurrency(order.total)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/track/${order.orderNumber}`}
                        className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Track
                      </Link>
                      <button
                        onClick={() => setInvoiceOrder(order)}
                        className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Invoice
                      </button>
                      <button
                        onClick={() => handleReorder(order)}
                        className="px-3 py-1.5 rounded-lg bg-orange-600 text-white text-xs font-semibold hover:bg-orange-700"
                      >
                        Reorder
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">My Table Reservations</h2>
            {state.reservations.length === 0 ? (
              <p className="text-sm text-slate-500">No reservations found.</p>
            ) : (
              <div className="space-y-3">
                {state.reservations.map((res) => (
                  <div key={res.id} className="p-4 rounded-xl border border-slate-100 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-sm text-slate-900">
                        {res.date} at {res.timeSlot} • {res.guests} Guests {res.tableNumber ? `(${res.tableNumber})` : ''}
                      </p>
                      <p className="text-xs text-slate-500 capitalize">Status: {res.status}</p>
                    </div>
                    {(res.status === 'pending' || res.status === 'confirmed') && (
                      <button
                        onClick={() => updateReservationStatus(res.id, 'cancelled')}
                        className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {invoiceOrder && <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />}
    </div>
  );
};
