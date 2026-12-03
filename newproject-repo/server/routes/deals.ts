import { Router } from 'express';
import { DealModel } from '../models/Deal';
import { requireRole } from '../utils/auth';
import { cleanString, isValidObjectId, roundMoney } from '../utils/validation';

const router = Router();

// GET all deals
router.get('/', async (_req, res) => {
  try {
    const deals = await DealModel.find().sort({ isActive: -1, discountPercent: -1 });
    res.json(deals);
  } catch (error) {
    console.error('GET /api/deals error:', error);
    res.status(500).json({ message: 'Error fetching deals' });
  }
});

// POST validate a promo code against an order subtotal
router.post('/validate', async (req, res) => {
  try {
    const code = cleanString(req.body.code).toUpperCase();
    const subtotal = Number(req.body.subtotal) || 0;
    if (!code) {
      return res.status(400).json({ message: 'Please enter a promo code.' });
    }
    const deal = await DealModel.findOne({ code, isActive: true });
    if (!deal) {
      return res.status(404).json({ message: 'Invalid or expired promo code.' });
    }
    if (subtotal < deal.minOrderAmount) {
      return res.status(400).json({
        message: `Minimum order of ₹${deal.minOrderAmount.toFixed(0)} required for code ${deal.code}.`,
      });
    }
    const discountAmount = roundMoney((subtotal * deal.discountPercent) / 100);
    res.json({ deal, discountAmount });
  } catch (error) {
    res.status(500).json({ message: 'Error validating promo code', error });
  }
});

// POST a new deal (Admin only)
router.post('/', requireRole('admin'), async (req, res) => {
  try {
    const title = cleanString(req.body.title);
    const description = cleanString(req.body.description);
    const code = cleanString(req.body.code).toUpperCase() || `MANNA${Math.floor(10 + Math.random() * 89)}`;
    const discountPercent = Number(req.body.discountPercent) || 10;
    const minOrderAmount = Math.max(0, Number(req.body.minOrderAmount) || 0);
    const validUntil = cleanString(req.body.validUntil);
    const isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : true;

    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required.' });
    }
    if (discountPercent < 1 || discountPercent > 90) {
      return res.status(400).json({ message: 'Discount percent must be between 1 and 90.' });
    }

    const existing = await DealModel.findOne({ code });
    if (existing) {
      return res.status(409).json({ message: `Promo code "${code}" already exists.` });
    }

    const newDeal = new DealModel({
      title,
      description,
      code,
      discountPercent,
      minOrderAmount,
      validUntil,
      isActive,
    });
    const savedDeal = await newDeal.save();
    res.status(201).json(savedDeal);
  } catch (error) {
    res.status(400).json({ message: 'Error adding deal', error });
  }
});

// PUT update an existing deal (Admin only)
router.put('/:id', requireRole('admin'), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid deal ID.' });
    }
    const deal = await DealModel.findById(req.params.id);
    if (!deal) {
      return res.status(404).json({ message: 'Deal not found' });
    }
    const title = cleanString(req.body.title);
    const description = cleanString(req.body.description);
    const code = cleanString(req.body.code).toUpperCase();
    const discountPercent = Number(req.body.discountPercent);
    const minOrderAmount = Math.max(0, Number(req.body.minOrderAmount) || 0);

    if (!title || !description || !code) {
      return res.status(400).json({ message: 'Title, description, and code are required.' });
    }
    if (!Number.isFinite(discountPercent) || discountPercent < 1 || discountPercent > 90) {
      return res.status(400).json({ message: 'Discount percent must be between 1 and 90.' });
    }

    const conflict = await DealModel.findOne({ code, _id: { $ne: req.params.id } });
    if (conflict) {
      return res.status(409).json({ message: `Promo code "${code}" already exists.` });
    }

    deal.title = title;
    deal.description = description;
    deal.code = code;
    deal.discountPercent = discountPercent;
    deal.minOrderAmount = minOrderAmount;
    if (req.body.isActive !== undefined) deal.isActive = Boolean(req.body.isActive);
    if (req.body.validUntil !== undefined) deal.validUntil = cleanString(req.body.validUntil);

    const saved = await deal.save();
    res.json(saved);
  } catch (error) {
    res.status(400).json({ message: 'Error updating deal', error });
  }
});

// PATCH toggle active status (Admin only)
router.patch('/:id', requireRole('admin'), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid deal ID.' });
    }
    const deal = await DealModel.findById(req.params.id);
    if (!deal) {
      return res.status(404).json({ message: 'Deal not found' });
    }
    if (req.body.isActive !== undefined) {
      deal.isActive = Boolean(req.body.isActive);
    }
    const saved = await deal.save();
    res.json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error updating deal', error });
  }
});

// DELETE a deal (Admin only)
router.delete('/:id', requireRole('admin'), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid deal ID.' });
    }
    const deletedDeal = await DealModel.findByIdAndDelete(req.params.id);
    if (!deletedDeal) {
      return res.status(404).json({ message: 'Deal not found' });
    }
    res.json({ message: 'Deal deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting deal', error });
  }
});

export default router;
