import { CategoryModel } from './models/Category';
import { MenuItemModel } from './models/MenuItem';
import { DealModel } from './models/Deal';
import { UserModel } from './models/User';
import { TableModel } from './models/Table';
import { InventoryItemModel } from './models/InventoryItem';
import { OrderModel } from './models/Order';
import { ReservationModel } from './models/Reservation';
import { SettingsModel } from './models/Settings';
import { hashPassword } from './utils/auth';

const SEED_CATEGORIES = [
  { name: 'Appetizers & Chaat', description: 'Crispy starters and authentic Indian street chaats', displayOrder: 1, isActive: true },
  { name: 'Main Courses', description: 'Rich signature curries and wholesome rice platters', displayOrder: 2, isActive: true },
  { name: 'Pizza & Pasta', description: 'Wood-fired artisan pizzas and creamy Italian pastas', displayOrder: 3, isActive: true },
  { name: 'Salads & Bowls', description: 'Fresh farm greens and chef-tossed healthy bowls', displayOrder: 4, isActive: true },
  { name: 'Desserts', description: 'Warm traditional sweets and gourmet confections', displayOrder: 5, isActive: true },
  { name: 'Beverages', description: 'Crafted coolers, masala chai, and fresh brews', displayOrder: 6, isActive: true },
];

const SEED_MENU_ITEMS = [
  {
    name: 'Classic Papdi Chaat',
    description: 'Crisp flour wafers topped with spiced potatoes, chickpeas, whipped yogurt, mint & tamarind chutneys.',
    price: 180,
    imageUrl: '/images/papdichaat.jpg',
    category: 'Appetizers & Chaat',
    isVeg: true,
    isAvailable: true,
    prepTimeMins: 10,
    orderCount: 42,
    tags: ['Bestseller', 'Street Classic'],
  },
  {
    name: 'Crunchy Sev Papdi Platter',
    description: 'Chef special crunchy papdi layered with pomegranate pearls, sev, and roasted cumin dressing.',
    price: 210,
    imageUrl: '/images/crunchypapdichart.jpg',
    category: 'Appetizers & Chaat',
    isVeg: true,
    isAvailable: true,
    prepTimeMins: 12,
    orderCount: 28,
    tags: ['Crispy', 'Chef Special'],
  },
  {
    name: 'Palak Paneer Royale',
    description: 'Velvety spinach puree simmered with roasted garlic, aromatic spices, and soft cottage cheese cubes.',
    price: 340,
    imageUrl: '/images/palakpaneer.jpg',
    category: 'Main Courses',
    isVeg: true,
    isAvailable: true,
    prepTimeMins: 20,
    orderCount: 54,
    tags: ['Bestseller', 'Gluten-Free'],
  },
  {
    name: 'Spicy Paneer Masala',
    description: 'Char-grilled paneer cubes tossed in a fiery tomato-onion gravy with crushed coriander and butter.',
    price: 360,
    imageUrl: '/images/spicypaneermasala.jpg',
    category: 'Main Courses',
    isVeg: true,
    isAvailable: true,
    prepTimeMins: 22,
    orderCount: 49,
    tags: ['Spicy', 'Signature'],
  },
  {
    name: 'Homestyle Rajma Chawal',
    description: 'Slow-cooked red kidney beans in spiced Punjabi masala served with fragrant steamed basmati rice.',
    price: 290,
    imageUrl: '/images/rajmachawal.jpg',
    category: 'Main Courses',
    isVeg: true,
    isAvailable: true,
    prepTimeMins: 18,
    orderCount: 37,
    tags: ['Comfort Food'],
  },
  {
    name: 'Creamy Arrabbiata Penne',
    description: 'Al dente penne pasta glazed in our signature roasted tomato-basil cream sauce with parmesan.',
    price: 320,
    imageUrl: '/images/penne.jpg',
    category: 'Pizza & Pasta',
    isVeg: true,
    isAvailable: true,
    prepTimeMins: 16,
    orderCount: 44,
    tags: ['Italian', 'Bestseller'],
  },
  {
    name: 'Artisan Margherita Pizza',
    description: 'Hand-stretched sourdough crust topped with San Marzano tomato sauce, fresh mozzarella, and sweet basil.',
    price: 390,
    imageUrl: '/images/pizza.jpg',
    category: 'Pizza & Pasta',
    isVeg: true,
    isAvailable: true,
    prepTimeMins: 18,
    orderCount: 61,
    tags: ['Wood-Fired', 'Most Ordered'],
  },
  {
    name: 'Mediterranean Garden Salad',
    description: 'Crisp iceberg, cherry tomatoes, cucumbers, Kalamata olives, and feta tossed in lemon herb vinaigrette.',
    price: 240,
    imageUrl: '/images/salad.jpg',
    category: 'Salads & Bowls',
    isVeg: true,
    isAvailable: true,
    prepTimeMins: 10,
    orderCount: 25,
    tags: ['Healthy', 'Low Cal'],
  },
  {
    name: 'Warm Saffron Gulab Jamun',
    description: 'Golden milk-solid dumplings steeped in warm cardamom, rosewater, and saffron sugar syrup (2 pcs).',
    price: 150,
    imageUrl: '/images/gulabjamun.jpg',
    category: 'Desserts',
    isVeg: true,
    isAvailable: true,
    prepTimeMins: 8,
    orderCount: 58,
    tags: ['Sweet', 'Classic'],
  },
  {
    name: 'Mint Masala Chaas & Lime Cooler',
    description: 'Chilled spiced buttermilk or sparkling fresh mint lime refresher crafted to pair with rich mains.',
    price: 110,
    imageUrl: '/images/food-fallback.svg',
    category: 'Beverages',
    isVeg: true,
    isAvailable: true,
    prepTimeMins: 5,
    orderCount: 31,
    tags: ['Refreshing'],
  },
];

const SEED_DEALS = [
  {
    title: 'Manna Grand Feast',
    description: 'Enjoy 15% off on all dine-in and take-out orders above ₹500.',
    code: 'MANNA15',
    discountPercent: 15,
    minOrderAmount: 500,
    isActive: true,
    validUntil: '2026-12-31',
  },
  {
    title: 'Midday Lunch Special',
    description: 'Flat 10% off on every order — valid on pizzas, pastas, and main courses.',
    code: 'LUNCH10',
    discountPercent: 10,
    minOrderAmount: 250,
    isActive: true,
    validUntil: '2026-12-31',
  },
  {
    title: 'Family Weekend Treat',
    description: 'Save 20% on group dining & family orders of ₹1,000 or more.',
    code: 'FAMILY20',
    discountPercent: 20,
    minOrderAmount: 1000,
    isActive: true,
    validUntil: '2026-12-31',
  },
];

const SEED_TABLES = [
  { tableNumber: 'T-01', capacity: 2, location: 'Window', status: 'available' },
  { tableNumber: 'T-02', capacity: 2, location: 'Window', status: 'available' },
  { tableNumber: 'T-03', capacity: 4, location: 'Indoor', status: 'available' },
  { tableNumber: 'T-04', capacity: 4, location: 'Indoor', status: 'available' },
  { tableNumber: 'T-05', capacity: 4, location: 'Patio', status: 'available' },
  { tableNumber: 'T-06', capacity: 6, location: 'Patio', status: 'available' },
  { tableNumber: 'T-07', capacity: 6, location: 'Indoor', status: 'available' },
  { tableNumber: 'T-08', capacity: 8, location: 'VIP', status: 'available' },
];

const SEED_INVENTORY = [
  { name: 'Fresh Paneer Blocks', category: 'Dairy', quantity: 18, unit: 'kg', minThreshold: 8, costPerUnit: 380, supplier: 'Amul Dairy Hub' },
  { name: 'Aged Basmati Rice', category: 'Grains', quantity: 45, unit: 'kg', minThreshold: 15, costPerUnit: 110, supplier: 'Punjab Grains Co.' },
  { name: 'San Marzano Tomatoes', category: 'Produce', quantity: 6, unit: 'kg', minThreshold: 10, costPerUnit: 160, supplier: 'FreshFarms Direct' },
  { name: 'Mozzarella Cheese', category: 'Dairy', quantity: 5, unit: 'kg', minThreshold: 8, costPerUnit: 520, supplier: 'Artisan Dairy' },
  { name: 'Durum Wheat Penne', category: 'Dry Goods', quantity: 22, unit: 'kg', minThreshold: 10, costPerUnit: 190, supplier: 'Italiano Imports' },
  { name: 'Extra Virgin Olive Oil', category: 'Oils & Spices', quantity: 12, unit: 'L', minThreshold: 5, costPerUnit: 850, supplier: 'MedGold Oils' },
  { name: 'Baby Spinach Leaves', category: 'Produce', quantity: 9, unit: 'kg', minThreshold: 6, costPerUnit: 95, supplier: 'GreenValley Farms' },
  { name: 'Kashmiri Saffron & Cardamom', category: 'Oils & Spices', quantity: 1.5, unit: 'kg', minThreshold: 1, costPerUnit: 2400, supplier: 'SpiceRoute Traders' },
];

export const seedDatabase = async () => {
  try {
    // 1. Seed Categories
    if ((await CategoryModel.countDocuments()) === 0) {
      await CategoryModel.insertMany(SEED_CATEGORIES);
      console.log('Seeded categories.');
    }

    // 2. Seed Menu Items (or fix legacy broken Google image links if existing)
    const menuCount = await MenuItemModel.countDocuments();
    if (menuCount === 0) {
      await MenuItemModel.insertMany(SEED_MENU_ITEMS);
      console.log('Seeded menu items.');
    } else {
      // Repair broken Google redirect URLs from legacy seed if present
      await MenuItemModel.updateMany(
        { imageUrl: { $regex: 'google\\.com/url' } },
        { $set: { imageUrl: '/images/gulabjamun.jpg' } }
      );
    }

    // 3. Seed Deals
    if ((await DealModel.countDocuments()) === 0) {
      await DealModel.insertMany(SEED_DEALS);
      console.log('Seeded deals.');
    }

    // 4. Seed Tables
    if ((await TableModel.countDocuments()) === 0) {
      await TableModel.insertMany(SEED_TABLES);
      console.log('Seeded tables.');
    }

    // 5. Seed Inventory
    if ((await InventoryItemModel.countDocuments()) === 0) {
      await InventoryItemModel.insertMany(SEED_INVENTORY);
      console.log('Seeded inventory.');
    }

    // 6. Seed Users (Admin, Staff, Customers)
    if ((await UserModel.countDocuments()) === 0) {
      await UserModel.insertMany([
        {
          name: 'Vikram Mehta',
          email: 'admin@manna.com',
          passwordHash: hashPassword('admin123'),
          role: 'admin',
          phone: '+91 98765 00001',
          staffDetails: { position: 'General Manager', shift: 'Full-Day', status: 'active', joinedAt: Date.now() - 86400000 * 180 },
        },
        {
          name: 'Rohan Kapoor',
          email: 'staff@manna.com',
          passwordHash: hashPassword('staff123'),
          role: 'staff',
          phone: '+91 98765 00002',
          staffDetails: { position: 'Kitchen Lead', shift: 'Morning', status: 'active', joinedAt: Date.now() - 86400000 * 120 },
        },
        {
          name: 'Priya Nair',
          email: 'priya@manna.com',
          passwordHash: hashPassword('staff123'),
          role: 'staff',
          phone: '+91 98765 00003',
          staffDetails: { position: 'Floor Captain', shift: 'Evening', status: 'active', joinedAt: Date.now() - 86400000 * 90 },
        },
        {
          name: 'Arjun Verma',
          email: 'arjun@manna.com',
          passwordHash: hashPassword('staff123'),
          role: 'staff',
          phone: '+91 98765 00004',
          staffDetails: { position: 'Sous Chef', shift: 'Full-Day', status: 'active', joinedAt: Date.now() - 86400000 * 60 },
        },
        {
          name: 'Ananya Sharma',
          email: 'customer@manna.com',
          passwordHash: hashPassword('customer123'),
          role: 'customer',
          phone: '+91 98111 22334',
          address: '42 Park Avenue, Indiranagar',
          createdAt: Date.now() - 86400000 * 30,
        },
        {
          name: 'Aarav Patel',
          email: 'aarav@example.com',
          passwordHash: hashPassword('customer123'),
          role: 'customer',
          phone: '+91 98222 33445',
          address: '19 Residency Road',
          createdAt: Date.now() - 86400000 * 20,
        },
      ]);
      console.log('Seeded users.');
    }

    // 7. Seed sample Orders across recent days for rich analytics
    if ((await OrderModel.countDocuments()) === 0) {
      const items = await MenuItemModel.find();
      const customers = await UserModel.find({ role: 'customer' });
      const cust1 = customers[0];
      const cust2 = customers[1] || customers[0];

      if (items.length >= 5) {
        const now = Date.now();
        const day = 86400000;
        const sampleSpecs = [
          { daysAgo: 0, status: 'pending', method: 'upi', paid: 'paid', type: 'dine-in', table: 'T-03', cust: cust1, picks: [0, 6, 8] },
          { daysAgo: 0, status: 'preparing', method: 'card', paid: 'paid', type: 'take-out', table: '', cust: cust2, picks: [2, 4, 9] },
          { daysAgo: 0, status: 'completed', method: 'upi', paid: 'paid', type: 'dine-in', table: 'T-01', cust: cust1, picks: [3, 5] },
          { daysAgo: 1, status: 'completed', method: 'card', paid: 'paid', type: 'dine-in', table: 'T-05', cust: cust2, picks: [6, 7, 8] },
          { daysAgo: 2, status: 'completed', method: 'cash', paid: 'paid', type: 'take-out', table: '', cust: cust1, picks: [1, 2, 4] },
          { daysAgo: 3, status: 'completed', method: 'upi', paid: 'paid', type: 'dine-in', table: 'T-04', cust: cust2, picks: [3, 6, 8] },
          { daysAgo: 5, status: 'completed', method: 'netbanking', paid: 'paid', type: 'dine-in', table: 'T-07', cust: cust1, picks: [0, 2, 5, 8] },
          { daysAgo: 9, status: 'completed', method: 'card', paid: 'paid', type: 'take-out', table: '', cust: cust2, picks: [6, 5] },
          { daysAgo: 14, status: 'completed', method: 'upi', paid: 'paid', type: 'dine-in', table: 'T-06', cust: cust1, picks: [2, 3, 4, 8] },
          { daysAgo: 22, status: 'completed', method: 'cash', paid: 'paid', type: 'dine-in', table: 'T-02', cust: cust2, picks: [0, 6] },
        ] as const;

        const seedOrders = sampleSpecs.map((spec, idx) => {
          const orderItems = spec.picks.map((pIdx) => {
            const m = items[pIdx % items.length];
            const qty = (idx + pIdx) % 2 === 0 ? 2 : 1;
            return {
              id: String(m._id),
              name: m.name,
              description: m.description,
              price: m.price,
              imageUrl: m.imageUrl,
              category: m.category,
              quantity: qty,
            };
          });
          const subtotal = orderItems.reduce((s, i) => s + i.price * i.quantity, 0);
          const tax = Math.round(subtotal * 0.05 * 100) / 100;
          const total = Math.round((subtotal + tax) * 100) / 100;
          return {
            orderNumber: `ORD-${1001 + idx}`,
            customerId: spec.cust?._id,
            customerName: spec.cust?.name || 'Guest Customer',
            customerPhone: spec.cust?.phone || '',
            items: orderItems,
            status: spec.status,
            createdAt: now - spec.daysAgo * day - idx * 3600000,
            updatedAt: now - spec.daysAgo * day,
            subtotal,
            tax,
            discount: 0,
            total,
            orderType: spec.type,
            tableNumber: spec.table,
            paymentMethod: spec.method,
            paymentStatus: spec.paid,
          };
        });

        await OrderModel.insertMany(seedOrders);
        console.log('Seeded historical orders.');
      }
    }

    // 8. Seed sample Reservations
    if ((await ReservationModel.countDocuments()) === 0) {
      const today = new Date().toISOString().split('T')[0];
      const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
      const cust = await UserModel.findOne({ role: 'customer' });
      await ReservationModel.insertMany([
        {
          customerId: cust?._id,
          customerName: cust?.name || 'Ananya Sharma',
          customerPhone: cust?.phone || '+91 98111 22334',
          customerEmail: cust?.email || 'customer@manna.com',
          tableNumber: 'T-05',
          guests: 4,
          date: today,
          timeSlot: '19:30',
          status: 'confirmed',
          specialRequests: 'Patio seating preferred for anniversary dinner.',
          createdAt: Date.now() - 3600000 * 5,
        },
        {
          customerName: 'Siddharth Rao',
          customerPhone: '+91 99001 44556',
          customerEmail: 'siddharth@example.com',
          tableNumber: 'T-08',
          guests: 6,
          date: tomorrow,
          timeSlot: '20:00',
          status: 'pending',
          specialRequests: 'Birthday dessert sparkler please.',
          createdAt: Date.now() - 3600000 * 2,
        },
      ]);
      console.log('Seeded reservations.');
    }

    // 9. Seed default Restaurant Settings
    if ((await SettingsModel.countDocuments()) === 0) {
      await new SettingsModel({}).save();
      console.log('Seeded default settings.');
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};
