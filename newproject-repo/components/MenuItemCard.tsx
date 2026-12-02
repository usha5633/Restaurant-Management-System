import React from 'react';
import type { MenuItem } from '../types';
import { useAppContext } from '../context/AppContext';
import { formatCurrency, handleImageError } from '../utils/format';
import { ClockIcon, PlusIcon } from './Icons';

interface MenuItemCardProps {
  item: MenuItem;
  onSelect?: (item: MenuItem) => void;
}

const MenuItemCard: React.FC<MenuItemCardProps> = ({ item, onSelect }) => {
  const { state, dispatch, showToast } = useAppContext();
  const cartItem = state.cart.find((c) => c.id === item.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!item.isAvailable) return;
    dispatch({ type: 'ADD_TO_CART', payload: { item, quantity: 1 } });
    showToast(`Added ${item.name} to cart`, 'success');
  };

  return (
    <div
      onClick={() => onSelect?.(item)}
      className={`group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:border-orange-200 overflow-hidden transition-all duration-300 flex flex-col ${
        onSelect ? 'cursor-pointer' : ''
      } ${!item.isAvailable ? 'opacity-75' : ''}`}
    >
      <div className="relative h-52 overflow-hidden bg-orange-50">
        <img
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          src={item.imageUrl}
          alt={item.name}
          loading="lazy"
          onError={handleImageError}
        />
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold shadow-sm backdrop-blur-sm ${
              item.isVeg ? 'bg-white/95 text-emerald-700' : 'bg-white/95 text-rose-700'
            }`}
          >
            ● {item.isVeg ? 'Veg' : 'Non-Veg'}
          </span>
          {item.tags?.[0] && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-600 text-white shadow-sm">
              {item.tags[0]}
            </span>
          )}
        </div>
        {!item.isAvailable && (
          <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center">
            <span className="px-3.5 py-1.5 rounded-full bg-white text-slate-900 text-xs font-bold uppercase tracking-wider shadow">
              Sold Out
            </span>
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
          <span className="font-semibold text-orange-600 uppercase tracking-wide">{item.category}</span>
          <span className="inline-flex items-center gap-1">
            <ClockIcon className="w-3.5 h-3.5" />
            {item.prepTimeMins || 15} mins
          </span>
        </div>

        <h3 className="text-lg font-bold text-slate-900 group-hover:text-orange-600 transition-colors mb-1.5">
          {item.name}
        </h3>
        <p className="text-slate-500 text-sm line-clamp-2 flex-1 mb-4">{item.description}</p>

        <div className="flex justify-between items-center pt-3 border-t border-slate-100">
          <span className="text-xl font-extrabold text-slate-900">{formatCurrency(item.price)}</span>
          <button
            onClick={handleAddToCart}
            disabled={!item.isAvailable}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              item.isAvailable
                ? 'bg-orange-600 text-white hover:bg-orange-700 shadow-sm shadow-orange-200 active:scale-95'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            <PlusIcon className="w-4 h-4" />
            {cartItem ? `Add (${cartItem.quantity})` : 'Add'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MenuItemCard;
