import { Router } from 'express';
import { SettingsModel } from '../models/Settings';
import { requireRole } from '../utils/auth';
import { cleanString } from '../utils/validation';

const router = Router();

// GET restaurant settings (public so storefront displays hours/contact/tax rate)
router.get('/', async (_req, res) => {
  try {
    let settings = await SettingsModel.findOne();
    if (!settings) {
      settings = await new SettingsModel({}).save();
    }
    res.json(settings);
  } catch (error) {
    console.error('GET /api/settings error:', error);
    res.status(500).json({ message: 'Error fetching settings' });
  }
});

// PUT update restaurant settings (Admin only)
router.put('/', requireRole('admin'), async (req, res) => {
  try {
    let settings = await SettingsModel.findOne();
    if (!settings) {
      settings = new SettingsModel({});
    }

    if (req.body.restaurantName !== undefined) {
      const val = cleanString(req.body.restaurantName);
      if (!val) return res.status(400).json({ message: 'Restaurant name cannot be empty.' });
      settings.restaurantName = val;
    }
    if (req.body.tagline !== undefined) settings.tagline = cleanString(req.body.tagline);
    if (req.body.address !== undefined) settings.address = cleanString(req.body.address);
    if (req.body.phone !== undefined) settings.phone = cleanString(req.body.phone);
    if (req.body.email !== undefined) settings.email = cleanString(req.body.email);
    if (req.body.gstin !== undefined) settings.gstin = cleanString(req.body.gstin);
    if (req.body.weekdayHours !== undefined) settings.weekdayHours = cleanString(req.body.weekdayHours);
    if (req.body.weekendHours !== undefined) settings.weekendHours = cleanString(req.body.weekendHours);
    if (req.body.taxRatePercent !== undefined) {
      const rate = Number(req.body.taxRatePercent);
      if (!Number.isFinite(rate) || rate < 0 || rate > 30) {
        return res.status(400).json({ message: 'Tax rate must be between 0% and 30%.' });
      }
      settings.taxRatePercent = rate;
    }
    if (req.body.acceptingOrders !== undefined) settings.acceptingOrders = Boolean(req.body.acceptingOrders);
    if (req.body.acceptingReservations !== undefined) {
      settings.acceptingReservations = Boolean(req.body.acceptingReservations);
    }
    settings.updatedAt = Date.now();

    const saved = await settings.save();
    res.json(saved);
  } catch (error) {
    console.error('PUT /api/settings error:', error);
    res.status(400).json({ message: 'Error updating settings' });
  }
});

export default router;
