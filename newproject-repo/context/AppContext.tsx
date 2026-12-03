import React, { createContext, useReducer, useContext, ReactNode, useEffect, useCallback, useState } from 'react';
import type {
  MenuItem,
  Category,
  CartItem,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  User,
  Deal,
  RestaurantTable,
  Reservation,
  ReservationStatus,
  InventoryItem,
  CustomerSummary,
  AnalyticsSummary,
  RestaurantSettings,
} from '../types';

const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || '/api';

const STORAGE_KEYS = {
  token: 'manna_auth_token',
  user: 'manna_auth_user',
  cart: 'manna_cart_items',
  recentOrders: 'manna_recent_orders',
};

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppState {
  menuItems: MenuItem[];
  categories: Category[];
  cart: CartItem[];
  orders: Order[];
  deals: Deal[];
  tables: RestaurantTable[];
  reservations: Reservation[];
  inventory: InventoryItem[];
  staffList: User[];
  customers: CustomerSummary[];
  analytics: AnalyticsSummary | null;
  settings: RestaurantSettings | null;
  user: User | null;
  token: string | null;
  recentOrderNumbers: string[];
  loading: boolean;
  error: string | null;
}

const loadStoredJson = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const initialState: AppState = {
  menuItems: [],
  categories: [],
  cart: loadStoredJson<CartItem[]>(STORAGE_KEYS.cart, []),
  orders: [],
  deals: [],
  tables: [],
  reservations: [],
  inventory: [],
  staffList: [],
  customers: [],
  analytics: null,
  settings: null,
  user: loadStoredJson<User | null>(STORAGE_KEYS.user, null),
  token: localStorage.getItem(STORAGE_KEYS.token),
  recentOrderNumbers: loadStoredJson<string[]>(STORAGE_KEYS.recentOrders, []),
  loading: true,
  error: null,
};

type AppAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_PUBLIC_DATA'; payload: { menuItems: MenuItem[]; categories: Category[]; deals: Deal[]; tables: RestaurantTable[]; settings?: RestaurantSettings | null } }
  | { type: 'SET_SETTINGS'; payload: RestaurantSettings }
  | { type: 'SET_ORDERS'; payload: Order[] }
  | { type: 'SET_RESERVATIONS'; payload: Reservation[] }
  | { type: 'SET_INVENTORY'; payload: InventoryItem[] }
  | { type: 'SET_STAFF'; payload: User[] }
  | { type: 'SET_CUSTOMERS'; payload: CustomerSummary[] }
  | { type: 'SET_ANALYTICS'; payload: AnalyticsSummary | null }
  | { type: 'SET_AUTH'; payload: { user: User; token: string } }
  | { type: 'UPDATE_USER'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'ADD_TO_CART'; payload: { item: MenuItem; quantity?: number } }
  | { type: 'REMOVE_FROM_CART'; payload: string }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'ADD_MENU_ITEM'; payload: MenuItem }
  | { type: 'UPDATE_MENU_ITEM'; payload: MenuItem }
  | { type: 'REMOVE_MENU_ITEM'; payload: string }
  | { type: 'SET_CATEGORIES'; payload: Category[] }
  | { type: 'ADD_ORDER'; payload: Order }
  | { type: 'UPDATE_ORDER'; payload: Order }
  | { type: 'ADD_DEAL'; payload: Deal }
  | { type: 'UPDATE_DEAL'; payload: Deal }
  | { type: 'REMOVE_DEAL'; payload: string }
  | { type: 'ADD_TABLE'; payload: RestaurantTable }
  | { type: 'UPDATE_TABLE'; payload: RestaurantTable }
  | { type: 'REMOVE_TABLE'; payload: string }
  | { type: 'ADD_RESERVATION'; payload: Reservation }
  | { type: 'UPDATE_RESERVATION'; payload: Reservation }
  | { type: 'ADD_INVENTORY'; payload: InventoryItem }
  | { type: 'UPDATE_INVENTORY'; payload: InventoryItem }
  | { type: 'REMOVE_INVENTORY'; payload: string }
  | { type: 'ADD_STAFF'; payload: User }
  | { type: 'UPDATE_STAFF'; payload: User }
  | { type: 'REMOVE_STAFF'; payload: string };

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'SET_PUBLIC_DATA':
      return {
        ...state,
        menuItems: action.payload.menuItems,
        categories: action.payload.categories,
        deals: action.payload.deals,
        tables: action.payload.tables,
        settings: action.payload.settings !== undefined ? action.payload.settings : state.settings,
      };
    case 'SET_SETTINGS':
      return { ...state, settings: action.payload };
    case 'SET_ORDERS':
      return { ...state, orders: action.payload };
    case 'SET_RESERVATIONS':
      return { ...state, reservations: action.payload };
    case 'SET_INVENTORY':
      return { ...state, inventory: action.payload };
    case 'SET_STAFF':
      return { ...state, staffList: action.payload };
    case 'SET_CUSTOMERS':
      return { ...state, customers: action.payload };
    case 'SET_ANALYTICS':
      return { ...state, analytics: action.payload };
    case 'SET_AUTH':
      return { ...state, user: action.payload.user, token: action.payload.token };
    case 'UPDATE_USER':
      return { ...state, user: action.payload };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        orders: [],
        reservations: [],
        inventory: [],
        staffList: [],
        customers: [],
        analytics: null,
      };
    case 'ADD_TO_CART': {
      const qty = action.payload.quantity ?? 1;
      const existingItem = state.cart.find((item) => item.id === action.payload.item.id);
      if (existingItem) {
        return {
          ...state,
          cart: state.cart.map((item) =>
            item.id === action.payload.item.id ? { ...item, quantity: item.quantity + qty } : item
          ),
        };
      }
      return {
        ...state,
        cart: [...state.cart, { ...action.payload.item, quantity: qty }],
      };
    }
    case 'REMOVE_FROM_CART':
      return { ...state, cart: state.cart.filter((item) => item.id !== action.payload) };
    case 'UPDATE_QUANTITY':
      return {
        ...state,
        cart: state.cart
          .map((item) => (item.id === action.payload.id ? { ...item, quantity: action.payload.quantity } : item))
          .filter((item) => item.quantity > 0),
      };
    case 'CLEAR_CART':
      return { ...state, cart: [] };
    case 'ADD_MENU_ITEM':
      return { ...state, menuItems: [...state.menuItems, action.payload] };
    case 'UPDATE_MENU_ITEM':
      return {
        ...state,
        menuItems: state.menuItems.map((item) => (item.id === action.payload.id ? action.payload : item)),
      };
    case 'REMOVE_MENU_ITEM':
      return { ...state, menuItems: state.menuItems.filter((item) => item.id !== action.payload) };
    case 'SET_CATEGORIES':
      return { ...state, categories: action.payload };
    case 'ADD_ORDER': {
      const recent = [action.payload.orderNumber, ...state.recentOrderNumbers.filter((n) => n !== action.payload.orderNumber)].slice(0, 10);
      return { ...state, orders: [action.payload, ...state.orders], recentOrderNumbers: recent };
    }
    case 'UPDATE_ORDER':
      return {
        ...state,
        orders: state.orders.map((order) => (order.id === action.payload.id ? action.payload : order)),
      };
    case 'ADD_DEAL':
      return { ...state, deals: [action.payload, ...state.deals] };
    case 'UPDATE_DEAL':
      return {
        ...state,
        deals: state.deals.map((d) => (d.id === action.payload.id ? action.payload : d)),
      };
    case 'REMOVE_DEAL':
      return { ...state, deals: state.deals.filter((deal) => deal.id !== action.payload) };
    case 'ADD_TABLE':
      return { ...state, tables: [...state.tables, action.payload] };
    case 'UPDATE_TABLE':
      return {
        ...state,
        tables: state.tables.map((t) => (t.id === action.payload.id ? action.payload : t)),
      };
    case 'REMOVE_TABLE':
      return { ...state, tables: state.tables.filter((t) => t.id !== action.payload) };
    case 'ADD_RESERVATION':
      return { ...state, reservations: [action.payload, ...state.reservations] };
    case 'UPDATE_RESERVATION':
      return {
        ...state,
        reservations: state.reservations.map((r) => (r.id === action.payload.id ? action.payload : r)),
      };
    case 'ADD_INVENTORY':
      return { ...state, inventory: [...state.inventory, action.payload] };
    case 'UPDATE_INVENTORY':
      return {
        ...state,
        inventory: state.inventory.map((i) => (i.id === action.payload.id ? action.payload : i)),
      };
    case 'REMOVE_INVENTORY':
      return { ...state, inventory: state.inventory.filter((i) => i.id !== action.payload) };
    case 'ADD_STAFF':
      return { ...state, staffList: [action.payload, ...state.staffList] };
    case 'UPDATE_STAFF':
      return {
        ...state,
        staffList: state.staffList.map((s) => (s.id === action.payload.id ? action.payload : s)),
      };
    case 'REMOVE_STAFF':
      return { ...state, staffList: state.staffList.filter((s) => s.id !== action.payload) };
    default:
      return state;
  }
};

export interface PlaceOrderInput {
  items: CartItem[];
  orderType: 'dine-in' | 'take-out';
  tableNumber?: string;
  roomNumber?: string;
  customerName?: string;
  customerPhone?: string;
  notes?: string;
  paymentMethod: PaymentMethod;
  dealCode?: string;
  idempotencyKey?: string;
}

interface AppContextProps {
  state: AppState;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  dispatch: React.Dispatch<AppAction>;
  refreshData: () => Promise<void>;
  refreshAdminData: () => Promise<void>;
  login: (email: string, password: string, portalOnly?: boolean) => Promise<{ ok: boolean; user?: User; error?: string }>;
  register: (payload: { name: string; email: string; password: string; phone?: string; address?: string }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (payload: { name: string; phone?: string; address?: string }) => Promise<boolean>;
  placeOrder: (order: PlaceOrderInput) => Promise<{ ok: boolean; order?: Order; error?: string }>;
  updateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
  updatePaymentStatus: (id: string, paymentStatus: PaymentStatus) => Promise<void>;
  trackOrder: (orderNumber: string) => Promise<Order | null>;
  validatePromoCode: (code: string, subtotal: number) => Promise<{ ok: boolean; deal?: Deal; discountAmount?: number; error?: string }>;
  addMenuItem: (item: Omit<MenuItem, 'id'>) => Promise<boolean>;
  updateMenuItem: (id: string, item: Omit<MenuItem, 'id'>) => Promise<boolean>;
  toggleMenuAvailability: (id: string) => Promise<void>;
  removeMenuItem: (id: string) => Promise<void>;
  addCategory: (cat: { name: string; description?: string; displayOrder?: number }) => Promise<boolean>;
  updateCategory: (id: string, cat: { name: string; description?: string; displayOrder?: number; isActive?: boolean }) => Promise<boolean>;
  removeCategory: (id: string) => Promise<void>;
  addDeal: (deal: Omit<Deal, 'id'>) => Promise<boolean>;
  updateDeal: (id: string, deal: Omit<Deal, 'id'>) => Promise<boolean>;
  toggleDeal: (id: string, isActive: boolean) => Promise<void>;
  removeDeal: (id: string) => Promise<void>;
  updateSettings: (updates: Partial<RestaurantSettings>) => Promise<boolean>;
  addTable: (table: { tableNumber: string; capacity: number; location: RestaurantTable['location'] }) => Promise<boolean>;
  updateTable: (id: string, updates: Partial<RestaurantTable>) => Promise<void>;
  removeTable: (id: string) => Promise<void>;
  createReservation: (payload: Omit<Reservation, 'id' | 'status' | 'createdAt'>) => Promise<{ ok: boolean; reservation?: Reservation; error?: string }>;
  updateReservationStatus: (id: string, status: ReservationStatus, tableNumber?: string) => Promise<void>;
  addInventoryItem: (item: Omit<InventoryItem, 'id' | 'lastRestockedAt'>) => Promise<boolean>;
  updateInventoryItem: (id: string, updates: Partial<InventoryItem>) => Promise<boolean>;
  adjustInventoryStock: (id: string, delta: number) => Promise<void>;
  removeInventoryItem: (id: string) => Promise<void>;
  addStaff: (payload: { name: string; email: string; password: string; phone?: string; position: string; shift: string }) => Promise<boolean>;
  updateStaff: (id: string, payload: Record<string, unknown>) => Promise<boolean>;
  removeStaff: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist cart & recent orders
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(state.cart));
  }, [state.cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.recentOrders, JSON.stringify(state.recentOrderNumbers));
  }, [state.recentOrderNumbers]);

  const apiFetch = useCallback(
    async (path: string, options: RequestInit = {}, authToken?: string | null) => {
      const tokenToUse = authToken !== undefined ? authToken : state.token;
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string> | undefined),
      };
      if (tokenToUse) {
        headers.Authorization = `Bearer ${tokenToUse}`;
      }
      const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          res.status >= 500
            ? `Backend server error (${res.status}). Check backend logs and MONGODB_URI configuration.`
            : 'API endpoint returned HTML instead of JSON. Configure VITE_API_URL or deploy the backend API.'
        );
      }
      const data = await res.json();
      if (!res.ok) {
        const fallback =
          res.status >= 500
            ? `Backend server error (${res.status}). Ensure backend API and MongoDB are running.`
            : `Request failed (${res.status})`;
        throw new Error(data.message || fallback);
      }
      return data;
    },
    [state.token]
  );

  const refreshData = useCallback(async () => {
    try {
      const [menuItems, categories, deals, tables, settings] = await Promise.all([
        apiFetch('/menu'),
        apiFetch('/categories'),
        apiFetch('/deals'),
        apiFetch('/tables'),
        apiFetch('/settings').catch(() => null),
      ]);

      if (!Array.isArray(menuItems) || !Array.isArray(categories) || !Array.isArray(deals) || !Array.isArray(tables)) {
        throw new Error('Unexpected API response format from server.');
      }

      dispatch({ type: 'SET_PUBLIC_DATA', payload: { menuItems, categories, deals, tables, settings } });

      if (state.token) {
        const [orders, reservations] = await Promise.all([
          apiFetch('/orders'),
          apiFetch('/reservations'),
        ]);
        dispatch({ type: 'SET_ORDERS', payload: orders });
        dispatch({ type: 'SET_RESERVATIONS', payload: reservations });
      }
      dispatch({ type: 'SET_ERROR', payload: null });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to reach server';
      dispatch({ type: 'SET_ERROR', payload: message });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [apiFetch, state.token]);

  const refreshAdminData = useCallback(async () => {
    if (!state.token || !state.user) return;
    try {
      const tasks: Promise<void>[] = [
        apiFetch('/orders').then((orders) => dispatch({ type: 'SET_ORDERS', payload: orders })),
        apiFetch('/reservations').then((reservations) => dispatch({ type: 'SET_RESERVATIONS', payload: reservations })),
        apiFetch('/tables').then((tables) =>
          dispatch({
            type: 'SET_PUBLIC_DATA',
            payload: { menuItems: state.menuItems, categories: state.categories, deals: state.deals, tables },
          })
        ),
        apiFetch('/inventory').then((inv) => dispatch({ type: 'SET_INVENTORY', payload: inv })),
      ];

      if (state.user.role === 'admin') {
        tasks.push(
          apiFetch('/analytics').then((analytics) => dispatch({ type: 'SET_ANALYTICS', payload: analytics })),
          apiFetch('/customers').then((customers) => dispatch({ type: 'SET_CUSTOMERS', payload: customers })),
          apiFetch('/staff').then((staff) => dispatch({ type: 'SET_STAFF', payload: staff }))
        );
      }

      await Promise.all(tasks);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to refresh dashboard data', 'error');
    }
  }, [apiFetch, showToast, state.categories, state.deals, state.menuItems, state.token, state.user]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Verify stored token on startup
  useEffect(() => {
    if (!state.token) return;
    apiFetch('/auth/me')
      .then((user) => {
        localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
        dispatch({ type: 'UPDATE_USER', payload: user });
      })
      .catch(() => {
        localStorage.removeItem(STORAGE_KEYS.token);
        localStorage.removeItem(STORAGE_KEYS.user);
        dispatch({ type: 'LOGOUT' });
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email: string, password: string, portalOnly = false) => {
    try {
      const { user, token } = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, portalOnly }),
      });
      localStorage.setItem(STORAGE_KEYS.token, token);
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
      dispatch({ type: 'SET_AUTH', payload: { user, token } });

      const [orders, reservations] = await Promise.all([
        apiFetch('/orders', {}, token),
        apiFetch('/reservations', {}, token),
      ]);
      dispatch({ type: 'SET_ORDERS', payload: orders });
      dispatch({ type: 'SET_RESERVATIONS', payload: reservations });

      showToast(`Welcome back, ${user.name}!`, 'success');
      return { ok: true, user };
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Login failed';
      return { ok: false, error: msg };
    }
  };

  const register = async (payload: { name: string; email: string; password: string; phone?: string; address?: string }) => {
    try {
      const { user, token } = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      localStorage.setItem(STORAGE_KEYS.token, token);
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
      dispatch({ type: 'SET_AUTH', payload: { user, token } });
      showToast('Account created successfully!', 'success');
      return { ok: true };
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Registration failed';
      return { ok: false, error: msg };
    }
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.user);
    dispatch({ type: 'LOGOUT' });
    showToast('Signed out successfully.', 'info');
  };

  const updateProfile = async (payload: { name: string; phone?: string; address?: string }) => {
    try {
      const updated = await apiFetch('/auth/me', { method: 'PATCH', body: JSON.stringify(payload) });
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(updated));
      dispatch({ type: 'UPDATE_USER', payload: updated });
      showToast('Profile updated!', 'success');
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to update profile', 'error');
      return false;
    }
  };

  const placeOrder = async (order: PlaceOrderInput) => {
    try {
      const newOrder: Order = await apiFetch('/orders', {
        method: 'POST',
        body: JSON.stringify(order),
      });
      dispatch({ type: 'ADD_ORDER', payload: newOrder });
      dispatch({ type: 'CLEAR_CART' });
      // Refresh tables in background if dine-in
      if (order.orderType === 'dine-in') {
        apiFetch('/tables').then((tables) =>
          dispatch({
            type: 'SET_PUBLIC_DATA',
            payload: { menuItems: state.menuItems, categories: state.categories, deals: state.deals, tables },
          })
        );
      }
      showToast(`Order ${newOrder.orderNumber} placed!`, 'success');
      return { ok: true, order: newOrder };
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to place order';
      showToast(msg, 'error');
      return { ok: false, error: msg };
    }
  };

  const updateOrderStatus = async (id: string, status: OrderStatus) => {
    try {
      const updated = await apiFetch(`/orders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      dispatch({ type: 'UPDATE_ORDER', payload: updated });
      showToast(`Order ${updated.orderNumber} marked as ${status}.`, 'success');
      if (state.user?.role === 'admin') {
        apiFetch('/analytics').then((a) => dispatch({ type: 'SET_ANALYTICS', payload: a }));
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to update order status', 'error');
    }
  };

  const updatePaymentStatus = async (id: string, paymentStatus: PaymentStatus) => {
    try {
      const updated = await apiFetch(`/orders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ paymentStatus }),
      });
      dispatch({ type: 'UPDATE_ORDER', payload: updated });
      showToast(`Payment status updated to ${paymentStatus}.`, 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to update payment status', 'error');
    }
  };

  const trackOrder = async (orderNumber: string): Promise<Order | null> => {
    try {
      return await apiFetch(`/orders/track/${encodeURIComponent(orderNumber.trim())}`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Order not found', 'error');
      return null;
    }
  };

  const validatePromoCode = async (code: string, subtotal: number) => {
    try {
      const data = await apiFetch('/deals/validate', {
        method: 'POST',
        body: JSON.stringify({ code, subtotal }),
      });
      return { ok: true, deal: data.deal, discountAmount: data.discountAmount };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : 'Invalid promo code' };
    }
  };

  const addMenuItem = async (item: Omit<MenuItem, 'id'>) => {
    try {
      const created = await apiFetch('/menu', { method: 'POST', body: JSON.stringify(item) });
      dispatch({ type: 'ADD_MENU_ITEM', payload: created });
      const cats = await apiFetch('/categories');
      dispatch({ type: 'SET_CATEGORIES', payload: cats });
      showToast(`Added "${created.name}" to menu.`, 'success');
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to add menu item', 'error');
      return false;
    }
  };

  const updateMenuItem = async (id: string, item: Omit<MenuItem, 'id'>) => {
    try {
      const updated = await apiFetch(`/menu/${id}`, { method: 'PUT', body: JSON.stringify(item) });
      dispatch({ type: 'UPDATE_MENU_ITEM', payload: updated });
      const cats = await apiFetch('/categories');
      dispatch({ type: 'SET_CATEGORIES', payload: cats });
      showToast(`Updated "${updated.name}".`, 'success');
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to update menu item', 'error');
      return false;
    }
  };

  const toggleMenuAvailability = async (id: string) => {
    try {
      const updated = await apiFetch(`/menu/${id}/availability`, { method: 'PATCH', body: JSON.stringify({}) });
      dispatch({ type: 'UPDATE_MENU_ITEM', payload: updated });
      showToast(`${updated.name} is now ${updated.isAvailable ? 'available' : 'unavailable'}.`, 'info');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to toggle availability', 'error');
    }
  };

  const removeMenuItem = async (id: string) => {
    try {
      await apiFetch(`/menu/${id}`, { method: 'DELETE' });
      dispatch({ type: 'REMOVE_MENU_ITEM', payload: id });
      const cats = await apiFetch('/categories');
      dispatch({ type: 'SET_CATEGORIES', payload: cats });
      showToast('Menu item deleted.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to remove menu item', 'error');
    }
  };

  const addCategory = async (cat: { name: string; description?: string; displayOrder?: number }) => {
    try {
      await apiFetch('/categories', { method: 'POST', body: JSON.stringify(cat) });
      const cats = await apiFetch('/categories');
      dispatch({ type: 'SET_CATEGORIES', payload: cats });
      showToast(`Category "${cat.name}" created.`, 'success');
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to create category', 'error');
      return false;
    }
  };

  const updateCategory = async (
    id: string,
    cat: { name: string; description?: string; displayOrder?: number; isActive?: boolean }
  ) => {
    try {
      await apiFetch(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(cat) });
      const [cats, menuItems] = await Promise.all([apiFetch('/categories'), apiFetch('/menu')]);
      dispatch({ type: 'SET_CATEGORIES', payload: cats });
      dispatch({
        type: 'SET_PUBLIC_DATA',
        payload: { menuItems, categories: cats, deals: state.deals, tables: state.tables },
      });
      showToast('Category updated.', 'success');
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to update category', 'error');
      return false;
    }
  };

  const removeCategory = async (id: string) => {
    try {
      await apiFetch(`/categories/${id}`, { method: 'DELETE' });
      const cats = await apiFetch('/categories');
      dispatch({ type: 'SET_CATEGORIES', payload: cats });
      showToast('Category removed.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to delete category', 'error');
    }
  };

  const addDeal = async (deal: Omit<Deal, 'id'>) => {
    try {
      const created = await apiFetch('/deals', { method: 'POST', body: JSON.stringify(deal) });
      dispatch({ type: 'ADD_DEAL', payload: created });
      showToast(`Deal "${created.code}" created.`, 'success');
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to create deal', 'error');
      return false;
    }
  };

  const updateDeal = async (id: string, deal: Omit<Deal, 'id'>) => {
    try {
      const updated = await apiFetch(`/deals/${id}`, { method: 'PUT', body: JSON.stringify(deal) });
      dispatch({ type: 'UPDATE_DEAL', payload: updated });
      showToast(`Deal "${updated.code}" updated.`, 'success');
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to update deal', 'error');
      return false;
    }
  };

  const updateSettings = async (updates: Partial<RestaurantSettings>) => {
    try {
      const updated = await apiFetch('/settings', { method: 'PUT', body: JSON.stringify(updates) });
      dispatch({ type: 'SET_SETTINGS', payload: updated });
      showToast('Restaurant settings saved.', 'success');
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to update settings', 'error');
      return false;
    }
  };

  const toggleDeal = async (id: string, isActive: boolean) => {
    try {
      const updated = await apiFetch(`/deals/${id}`, { method: 'PATCH', body: JSON.stringify({ isActive }) });
      dispatch({ type: 'UPDATE_DEAL', payload: updated });
      showToast(`Deal ${updated.isActive ? 'activated' : 'paused'}.`, 'info');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to update deal', 'error');
    }
  };

  const removeDeal = async (id: string) => {
    try {
      await apiFetch(`/deals/${id}`, { method: 'DELETE' });
      dispatch({ type: 'REMOVE_DEAL', payload: id });
      showToast('Deal removed.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to delete deal', 'error');
    }
  };

  const addTable = async (table: { tableNumber: string; capacity: number; location: RestaurantTable['location'] }) => {
    try {
      const created = await apiFetch('/tables', { method: 'POST', body: JSON.stringify(table) });
      dispatch({ type: 'ADD_TABLE', payload: created });
      showToast(`Table ${created.tableNumber} added.`, 'success');
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to add table', 'error');
      return false;
    }
  };

  const updateTable = async (id: string, updates: Partial<RestaurantTable>) => {
    try {
      const updated = await apiFetch(`/tables/${id}`, { method: 'PATCH', body: JSON.stringify(updates) });
      dispatch({ type: 'UPDATE_TABLE', payload: updated });
      showToast(`Table ${updated.tableNumber} updated.`, 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to update table', 'error');
    }
  };

  const removeTable = async (id: string) => {
    try {
      await apiFetch(`/tables/${id}`, { method: 'DELETE' });
      dispatch({ type: 'REMOVE_TABLE', payload: id });
      showToast('Table removed.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to remove table', 'error');
    }
  };

  const createReservation = async (payload: Omit<Reservation, 'id' | 'status' | 'createdAt'>) => {
    try {
      const created = await apiFetch('/reservations', { method: 'POST', body: JSON.stringify(payload) });
      dispatch({ type: 'ADD_RESERVATION', payload: created });
      showToast('Table reservation submitted!', 'success');
      return { ok: true, reservation: created };
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to create reservation';
      showToast(msg, 'error');
      return { ok: false, error: msg };
    }
  };

  const updateReservationStatus = async (id: string, status: ReservationStatus, tableNumber?: string) => {
    try {
      const updated = await apiFetch(`/reservations/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, tableNumber }),
      });
      dispatch({ type: 'UPDATE_RESERVATION', payload: updated });
      const tables = await apiFetch('/tables');
      dispatch({
        type: 'SET_PUBLIC_DATA',
        payload: { menuItems: state.menuItems, categories: state.categories, deals: state.deals, tables },
      });
      showToast(`Reservation marked as ${status}.`, 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to update reservation', 'error');
    }
  };

  const addInventoryItem = async (item: Omit<InventoryItem, 'id' | 'lastRestockedAt'>) => {
    try {
      const created = await apiFetch('/inventory', { method: 'POST', body: JSON.stringify(item) });
      dispatch({ type: 'ADD_INVENTORY', payload: created });
      showToast(`Added "${created.name}" to inventory.`, 'success');
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to add inventory item', 'error');
      return false;
    }
  };

  const updateInventoryItem = async (id: string, updates: Partial<InventoryItem>) => {
    try {
      const updated = await apiFetch(`/inventory/${id}`, { method: 'PUT', body: JSON.stringify(updates) });
      dispatch({ type: 'UPDATE_INVENTORY', payload: updated });
      showToast(`Updated "${updated.name}".`, 'success');
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to update inventory', 'error');
      return false;
    }
  };

  const adjustInventoryStock = async (id: string, delta: number) => {
    try {
      const updated = await apiFetch(`/inventory/${id}`, { method: 'PUT', body: JSON.stringify({ delta }) });
      dispatch({ type: 'UPDATE_INVENTORY', payload: updated });
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to adjust stock', 'error');
    }
  };

  const removeInventoryItem = async (id: string) => {
    try {
      await apiFetch(`/inventory/${id}`, { method: 'DELETE' });
      dispatch({ type: 'REMOVE_INVENTORY', payload: id });
      showToast('Inventory item deleted.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to delete inventory item', 'error');
    }
  };

  const addStaff = async (payload: { name: string; email: string; password: string; phone?: string; position: string; shift: string }) => {
    try {
      const created = await apiFetch('/staff', { method: 'POST', body: JSON.stringify(payload) });
      dispatch({ type: 'ADD_STAFF', payload: created });
      showToast(`Staff account created for ${created.name}.`, 'success');
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to add staff member', 'error');
      return false;
    }
  };

  const updateStaff = async (id: string, payload: Record<string, unknown>) => {
    try {
      const updated = await apiFetch(`/staff/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
      dispatch({ type: 'UPDATE_STAFF', payload: updated });
      showToast(`Updated ${updated.name}.`, 'success');
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to update staff', 'error');
      return false;
    }
  };

  const removeStaff = async (id: string) => {
    try {
      await apiFetch(`/staff/${id}`, { method: 'DELETE' });
      dispatch({ type: 'REMOVE_STAFF', payload: id });
      showToast('Staff member removed.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to remove staff', 'error');
    }
  };

  return (
    <AppContext.Provider
      value={{
        state,
        toasts,
        showToast,
        dismissToast,
        dispatch,
        refreshData,
        refreshAdminData,
        login,
        register,
        logout,
        updateProfile,
        placeOrder,
        updateOrderStatus,
        updatePaymentStatus,
        trackOrder,
        validatePromoCode,
        addMenuItem,
        updateMenuItem,
        toggleMenuAvailability,
        removeMenuItem,
        addCategory,
        updateCategory,
        removeCategory,
        addDeal,
        updateDeal,
        toggleDeal,
        removeDeal,
        updateSettings,
        addTable,
        updateTable,
        removeTable,
        createReservation,
        updateReservationStatus,
        addInventoryItem,
        updateInventoryItem,
        adjustInventoryStock,
        removeInventoryItem,
        addStaff,
        updateStaff,
        removeStaff,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
