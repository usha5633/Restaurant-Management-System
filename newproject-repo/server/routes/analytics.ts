import { Router } from 'express';
import { OrderModel } from '../models/Order';
import { MenuItemModel } from '../models/MenuItem';
import { UserModel } from '../models/User';
import { requireRole } from '../utils/auth';
import { roundMoney } from '../utils/validation';
import type { AnalyticsSummary, SalesPoint } from '../../types';

const router = Router();

// GET full analytics & sales time series (Admin only)
router.get('/', requireRole('admin'), async (_req, res) => {
  try {
    const [orders, menuItems, totalCustomers] = await Promise.all([
      OrderModel.find().sort({ createdAt: -1 }),
      MenuItemModel.find(),
      UserModel.countDocuments({ role: 'customer' }),
    ]);

    const nonCancelled = orders.filter((o) => o.status !== 'cancelled');
    const completedOrdersList = orders.filter((o) => o.status === 'completed');
    const totalRevenue = roundMoney(nonCancelled.reduce((sum, o) => sum + o.total, 0));
    const averageOrderValue =
      nonCancelled.length > 0 ? roundMoney(totalRevenue / nonCancelled.length) : 0;

    // Build Daily series (Last 7 days)
    const now = new Date();
    const daily: SalesPoint[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const start = d.getTime();
      const end = start + 86400000;
      const dayOrders = nonCancelled.filter((o) => o.createdAt >= start && o.createdAt < end);
      daily.push({
        label: d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
        revenue: roundMoney(dayOrders.reduce((s, o) => s + o.total, 0)),
        orders: dayOrders.length,
      });
    }

    // Build Weekly series (Last 4 weeks)
    const weekly: SalesPoint[] = [];
    for (let w = 3; w >= 0; w--) {
      const end = now.getTime() - w * 7 * 86400000;
      const start = end - 7 * 86400000;
      const weekOrders = nonCancelled.filter((o) => o.createdAt >= start && o.createdAt < end);
      weekly.push({
        label: w === 0 ? 'This Week' : `${w}w Ago`,
        revenue: roundMoney(weekOrders.reduce((s, o) => s + o.total, 0)),
        orders: weekOrders.length,
      });
    }

    // Build Monthly series (Last 6 months)
    const monthly: SalesPoint[] = [];
    for (let m = 5; m >= 0; m--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - m, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - m + 1, 1);
      const monthOrders = nonCancelled.filter(
        (o) => o.createdAt >= monthStart.getTime() && o.createdAt < monthEnd.getTime()
      );
      monthly.push({
        label: monthStart.toLocaleDateString('en-US', { month: 'short' }),
        revenue: roundMoney(monthOrders.reduce((s, o) => s + o.total, 0)),
        orders: monthOrders.length,
      });
    }

    // Popular items + category revenue
    const itemStats = new Map<
      string,
      { id: string; name: string; category: string; quantity: number; revenue: number }
    >();
    const categoryMap = new Map<string, { category: string; revenue: number; count: number }>();
    const paymentMap = new Map<string, { method: string; count: number; revenue: number }>();
    const orderTypeMap = new Map<string, { type: string; count: number; revenue: number }>();

    for (const order of nonCancelled) {
      const pm = order.paymentMethod || 'cash';
      const pmEntry = paymentMap.get(pm) || { method: pm, count: 0, revenue: 0 };
      pmEntry.count += 1;
      pmEntry.revenue = roundMoney(pmEntry.revenue + order.total);
      paymentMap.set(pm, pmEntry);

      const ot = order.orderType || 'dine-in';
      const otEntry = orderTypeMap.get(ot) || { type: ot, count: 0, revenue: 0 };
      otEntry.count += 1;
      otEntry.revenue = roundMoney(otEntry.revenue + order.total);
      orderTypeMap.set(ot, otEntry);

      for (const item of order.items) {
        const lineRev = item.price * item.quantity;
        const existingItem = itemStats.get(item.name) || {
          id: item.id,
          name: item.name,
          category: item.category,
          quantity: 0,
          revenue: 0,
        };
        existingItem.quantity += item.quantity;
        existingItem.revenue = roundMoney(existingItem.revenue + lineRev);
        itemStats.set(item.name, existingItem);

        const catEntry = categoryMap.get(item.category) || {
          category: item.category,
          revenue: 0,
          count: 0,
        };
        catEntry.count += item.quantity;
        catEntry.revenue = roundMoney(catEntry.revenue + lineRev);
        categoryMap.set(item.category, catEntry);
      }
    }

    const summary: AnalyticsSummary = {
      kpis: {
        totalRevenue,
        totalOrders: orders.length,
        pendingOrders: orders.filter((o) => o.status === 'pending').length,
        preparingOrders: orders.filter((o) => o.status === 'preparing').length,
        readyOrders: orders.filter((o) => o.status === 'ready').length,
        completedOrders: completedOrdersList.length,
        cancelledOrders: orders.filter((o) => o.status === 'cancelled').length,
        totalCustomers,
        totalMenuItems: menuItems.length,
        averageOrderValue,
      },
      salesSeries: { daily, weekly, monthly },
      popularItems: Array.from(itemStats.values())
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 6),
      categoryBreakdown: Array.from(categoryMap.values()).sort((a, b) => b.revenue - a.revenue),
      paymentBreakdown: Array.from(paymentMap.values()).sort((a, b) => b.revenue - a.revenue),
      orderTypeBreakdown: Array.from(orderTypeMap.values()),
    };

    res.json(summary);
  } catch (error) {
    console.error('GET /api/analytics error:', error);
    res.status(500).json({ message: 'Error generating analytics' });
  }
});

export default router;

