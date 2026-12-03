import { Router } from 'express';
import { OrderModel } from '../models/Order';
import { MenuItemModel } from '../models/MenuItem';
import { DealModel } from '../models/Deal';
import { TableModel } from '../models/Table';
import { SettingsModel } from '../models/Settings';
import { requireRole } from '../utils/auth';
import { cleanString, isValidObjectId, roundMoney } from '../utils/validation';
import type { OrderStatus, PaymentMethod, PaymentStatus } from '../../types';

const router = Router();
const DEFAULT_TAX_RATE = 0.05; // 5% GST fallback

const ALLOWED_STATUSES: OrderStatus[] = ['pending', 'preparing', 'ready', 'completed', 'cancelled'];
const ALLOWED_PAYMENT_METHODS: PaymentMethod[] = ['cash', 'upi', 'card', 'netbanking'];
const ALLOWED_PAYMENT_STATUSES: PaymentStatus[] = ['pending', 'paid', 'refunded'];

// GET orders (Admin/Staff see all; authenticated customer sees their own; guests get empty unless tracking specific order)
router.get('/', async (req, res) => {
  try {
    if (req.authUser && (req.authUser.role === 'admin' || req.authUser.role === 'staff')) {
      const orders = await OrderModel.find().sort({ createdAt: -1 });
      return res.json(orders);
    }
    if (req.authUser && req.authUser.role === 'customer' && isValidObjectId(req.authUser.userId)) {
      const orders = await OrderModel.find({ customerId: req.authUser.userId }).sort({ createdAt: -1 });
      return res.json(orders);
    }
    res.json([]);
  } catch (error) {
    console.error('GET /api/orders error:', error);
    res.status(500).json({ message: 'Error fetching orders' });
  }
});

// GET track an order publicly by orderNumber (e.g., ORD-1001) or Mongo ID
router.get('/track/:identifier', async (req, res) => {
  try {
    const identifier = cleanString(req.params.identifier).toUpperCase();
    let order = await OrderModel.findOne({ orderNumber: identifier });
    if (!order && isValidObjectId(req.params.identifier)) {
      order = await OrderModel.findById(req.params.identifier);
    }
    if (!order) {
      return res.status(404).json({ message: 'Order not found. Please check your Order Number.' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Error tracking order', error });
  }
});

// POST a new order (server-side pricing, validation, and idempotency protection)
router.post('/', async (req, res) => {
  try {
    const idempotencyKey = cleanString(req.body.idempotencyKey);
    if (idempotencyKey) {
      const duplicate = await OrderModel.findOne({ idempotencyKey });
      if (duplicate) {
        return res.status(200).json(duplicate);
      }
    }

    const rawItems = Array.isArray(req.body.items) ? req.body.items : [];
    if (rawItems.length === 0) {
      return res.status(400).json({ message: 'Order must contain at least one item.' });
    }

    const orderType = req.body.orderType === 'take-out' ? 'take-out' : 'dine-in';
    const tableNumber = cleanString(req.body.tableNumber);
    const roomNumber = cleanString(req.body.roomNumber);
    const notes = cleanString(req.body.notes);
    const customerName =
      cleanString(req.body.customerName) || req.authUser?.name || 'Guest Customer';
    const customerPhone = cleanString(req.body.customerPhone);
    const paymentMethod: PaymentMethod = ALLOWED_PAYMENT_METHODS.includes(req.body.paymentMethod)
      ? req.body.paymentMethod
      : 'cash';

    if (orderType === 'dine-in' && !tableNumber) {
      return res.status(400).json({ message: 'Table number is required for dine-in orders.' });
    }

    // Look up authoritative menu items from database to prevent price tampering
    const itemIds = rawItems.map((i: any) => String(i.id || '')).filter(isValidObjectId);
    const dbMenuItems = await MenuItemModel.find({ _id: { $in: itemIds } });
    const menuMap = new Map(dbMenuItems.map((m) => [String(m._id), m]));

    const verifiedItems = [];
    let subtotal = 0;

    for (const raw of rawItems) {
      const qty = Math.floor(Number(raw.quantity));
      if (!Number.isFinite(qty) || qty < 1 || qty > 50) {
        return res.status(400).json({ message: 'Invalid item quantity.' });
      }
      const dbItem = menuMap.get(String(raw.id));
      if (!dbItem) {
        return res.status(400).json({ message: `Menu item "${raw.name || raw.id}" no longer exists.` });
      }
      if (!dbItem.isAvailable) {
        return res.status(400).json({ message: `"${dbItem.name}" is currently out of stock.` });
      }
      subtotal += dbItem.price * qty;
      verifiedItems.push({
        id: String(dbItem._id),
        name: dbItem.name,
        description: dbItem.description,
        price: dbItem.price,
        imageUrl: dbItem.imageUrl,
        category: dbItem.category,
        quantity: qty,
      });
    }

    subtotal = roundMoney(subtotal);

    // Optional promo code calculation
    let discount = 0;
    let appliedDealCode = '';
    const requestedCode = cleanString(req.body.dealCode).toUpperCase();
    if (requestedCode) {
      const deal = await DealModel.findOne({ code: requestedCode, isActive: true });
      if (deal && subtotal >= deal.minOrderAmount) {
        discount = roundMoney((subtotal * deal.discountPercent) / 100);
        appliedDealCode = deal.code;
      }
    }

    const settings = await SettingsModel.findOne();
    if (settings && !settings.acceptingOrders) {
      return res.status(400).json({ message: 'Online ordering is currently paused by the restaurant.' });
    }
    const taxRate = settings ? settings.taxRatePercent / 100 : DEFAULT_TAX_RATE;

    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = roundMoney(taxableAmount * taxRate);
    const total = roundMoney(taxableAmount + tax);

    // Generate unique sequential-style orderNumber
    const orderCount = await OrderModel.countDocuments();
    const orderNumber = `ORD-${1001 + orderCount}-${Math.floor(10 + Math.random() * 89)}`;

    // Online methods mark payment as paid; Cash defaults to pending until collected by staff
    const paymentStatus: PaymentStatus = paymentMethod === 'cash' ? 'pending' : 'paid';

    const newOrder = new OrderModel({
      orderNumber,
      customerId: req.authUser?.userId || undefined,
      customerName,
      customerPhone,
      items: verifiedItems,
      status: 'pending',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      subtotal,
      tax,
      discount,
      dealCode: appliedDealCode,
      total,
      orderType,
      tableNumber: orderType === 'dine-in' ? tableNumber : '',
      roomNumber,
      notes,
      paymentMethod,
      paymentStatus,
      idempotencyKey: idempotencyKey || undefined,
    });

    const savedOrder = await newOrder.save();

    // Increment orderCount popularity on MenuItems & update Table status if dine-in
    await Promise.all([
      ...verifiedItems.map((item) =>
        MenuItemModel.findByIdAndUpdate(item.id, { $inc: { orderCount: item.quantity } })
      ),
      orderType === 'dine-in' && tableNumber
        ? TableModel.findOneAndUpdate(
            { tableNumber },
            { status: 'occupied', currentOrderId: String(savedOrder._id) }
          )
        : Promise.resolve(),
    ]);

    res.status(201).json(savedOrder);
  } catch (error) {
    res.status(400).json({ message: 'Error placing order', error });
  }
});

// PATCH to update order status or payment status (Admin or Staff)
router.patch('/:id', requireRole('admin', 'staff'), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid order ID.' });
    }

    const updates: Record<string, unknown> = { updatedAt: Date.now() };

    if (req.body.status !== undefined) {
      if (!ALLOWED_STATUSES.includes(req.body.status)) {
        return res.status(400).json({ message: 'Invalid order status.' });
      }
      updates.status = req.body.status;
    }

    if (req.body.paymentStatus !== undefined) {
      if (!ALLOWED_PAYMENT_STATUSES.includes(req.body.paymentStatus)) {
        return res.status(400).json({ message: 'Invalid payment status.' });
      }
      updates.paymentStatus = req.body.paymentStatus;
    }

    const updatedOrder = await OrderModel.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!updatedOrder) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Free table when dine-in order completes or cancels
    if (
      updatedOrder.orderType === 'dine-in' &&
      updatedOrder.tableNumber &&
      (updatedOrder.status === 'completed' || updatedOrder.status === 'cancelled')
    ) {
      await TableModel.findOneAndUpdate(
        { tableNumber: updatedOrder.tableNumber, currentOrderId: String(updatedOrder._id) },
        { status: 'available', currentOrderId: '' }
      );
    }

    res.json(updatedOrder);
  } catch (error) {
    res.status(500).json({ message: 'Error updating order', error });
  }
});

export default router;
