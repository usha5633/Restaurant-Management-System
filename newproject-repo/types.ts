export type UserRole = 'customer' | 'staff' | 'admin';

export interface StaffDetails {
  position: string;
  shift: 'Morning' | 'Evening' | 'Full-Day';
  phone?: string;
  status: 'active' | 'on-leave' | 'inactive';
  joinedAt: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  address?: string;
  staffDetails?: StaffDetails;
  createdAt?: number;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  displayOrder: number;
  isActive: boolean;
  itemCount?: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  isVeg: boolean;
  isAvailable: boolean;
  prepTimeMins: number;
  orderCount?: number;
  tags?: string[];
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface Deal {
  id: string;
  title: string;
  description: string;
  code: string;
  discountPercent: number;
  minOrderAmount: number;
  isActive: boolean;
  validUntil?: string;
}

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';
export type PaymentMethod = 'cash' | 'upi' | 'card' | 'netbanking';
export type PaymentStatus = 'pending' | 'paid' | 'refunded';

export interface OrderItemSnapshot {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId?: string;
  customerName: string;
  customerPhone?: string;
  items: OrderItemSnapshot[];
  status: OrderStatus;
  createdAt: number;
  updatedAt?: number;
  subtotal: number;
  tax: number;
  discount: number;
  dealCode?: string;
  total: number;
  orderType: 'dine-in' | 'take-out';
  tableNumber?: string;
  roomNumber?: string;
  notes?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  idempotencyKey?: string;
}

export type TableStatus = 'available' | 'occupied' | 'reserved';
export type TableLocation = 'Indoor' | 'Patio' | 'VIP' | 'Window';

export interface RestaurantTable {
  id: string;
  tableNumber: string;
  capacity: number;
  location: TableLocation;
  status: TableStatus;
  currentOrderId?: string;
}

export type ReservationStatus = 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled';

export interface Reservation {
  id: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  tableNumber?: string;
  guests: number;
  date: string;
  timeSlot: string;
  status: ReservationStatus;
  specialRequests?: string;
  createdAt: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  minThreshold: number;
  costPerUnit: number;
  supplier?: string;
  lastRestockedAt: number;
}

export interface RestaurantSettings {
  id: string;
  restaurantName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  gstin: string;
  taxRatePercent: number;
  weekdayHours: string;
  weekendHours: string;
  acceptingOrders: boolean;
  acceptingReservations: boolean;
  updatedAt: number;
}

export interface CustomerSummary {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  createdAt: number;
  totalOrders: number;
  totalSpent: number;
  lastOrderAt?: number;
}

export interface SalesPoint {
  label: string;
  revenue: number;
  orders: number;
}

export interface AnalyticsSummary {
  kpis: {
    totalRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    preparingOrders: number;
    readyOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    totalCustomers: number;
    totalMenuItems: number;
    averageOrderValue: number;
  };
  salesSeries: {
    daily: SalesPoint[];
    weekly: SalesPoint[];
    monthly: SalesPoint[];
  };
  popularItems: Array<{ id: string; name: string; category: string; quantity: number; revenue: number }>;
  categoryBreakdown: Array<{ category: string; revenue: number; count: number }>;
  paymentBreakdown: Array<{ method: string; count: number; revenue: number }>;
  orderTypeBreakdown: Array<{ type: string; count: number; revenue: number }>;
}
