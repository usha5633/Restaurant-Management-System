import { Router } from 'express';
import { UserModel } from '../models/User';
import { OrderModel } from '../models/Order';
import { requireRole } from '../utils/auth';

const router = Router();

// GET customers with order totals aggregated (Admin or Staff)
router.get('/', requireRole('admin', 'staff'), async (_req, res) => {
  try {
    const [customers, orders] = await Promise.all([
      UserModel.find({ role: 'customer' }).sort({ createdAt: -1 }),
      OrderModel.find({ status: { $ne: 'cancelled' } }),
    ]);

    const statsByCustomerId = new Map<
      string,
      { totalOrders: number; totalSpent: number; lastOrderAt?: number }
    >();

    for (const order of orders) {
      const cid = order.customerId?.toString();
      if (!cid) continue;
      const prev = statsByCustomerId.get(cid) || { totalOrders: 0, totalSpent: 0 };
      prev.totalOrders += 1;
      prev.totalSpent += order.total;
      if (!prev.lastOrderAt || order.createdAt > prev.lastOrderAt) {
        prev.lastOrderAt = order.createdAt;
      }
      statsByCustomerId.set(cid, prev);
    }

    const summaries = customers.map((c) => {
      const json = c.toJSON();
      const stats = statsByCustomerId.get(json.id) || {
        totalOrders: 0,
        totalSpent: 0,
        lastOrderAt: undefined,
      };
      return {
        id: json.id,
        name: json.name,
        email: json.email,
        phone: json.phone,
        address: json.address,
        createdAt: json.createdAt,
        totalOrders: stats.totalOrders,
        totalSpent: Math.round(stats.totalSpent * 100) / 100,
        lastOrderAt: stats.lastOrderAt,
      };
    });

    res.json(summaries);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching customers', error });
  }
});

export default router;

