import { Router } from 'express';
import { InventoryItemModel } from '../models/InventoryItem';
import { requireRole } from '../utils/auth';
import { cleanString, isValidObjectId } from '../utils/validation';

const router = Router();

// GET all inventory items (Admin or Staff)
router.get('/', requireRole('admin', 'staff'), async (_req, res) => {
  try {
    const items = await InventoryItemModel.find().sort({ category: 1, name: 1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching inventory', error });
  }
});

// POST add inventory item (Admin only)
router.post('/', requireRole('admin'), async (req, res) => {
  try {
    const name = cleanString(req.body.name);
    const category = cleanString(req.body.category);
    const unit = cleanString(req.body.unit);
    const quantity = Number(req.body.quantity);
    const minThreshold = Number(req.body.minThreshold) || 10;
    const costPerUnit = Number(req.body.costPerUnit) || 0;
    const supplier = cleanString(req.body.supplier);

    if (!name || !category || !unit || !Number.isFinite(quantity) || quantity < 0) {
      return res.status(400).json({ message: 'Name, category, unit, and non-negative quantity are required.' });
    }

    const existing = await InventoryItemModel.findOne({ name: new RegExp(`^${name}$`, 'i') });
    if (existing) {
      return res.status(409).json({ message: `Inventory item "${name}" already exists.` });
    }

    const created = await new InventoryItemModel({
      name,
      category,
      quantity,
      unit,
      minThreshold,
      costPerUnit,
      supplier,
      lastRestockedAt: Date.now(),
    }).save();
    res.status(201).json(created);
  } catch (error) {
    res.status(400).json({ message: 'Error creating inventory item', error });
  }
});

// PUT update inventory item or adjust stock (Admin or Staff for stock updates)
router.put('/:id', requireRole('admin', 'staff'), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid inventory ID.' });
    }
    const item = await InventoryItemModel.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found.' });
    }

    if (req.body.delta !== undefined) {
      const delta = Number(req.body.delta);
      const nextQty = Math.max(0, item.quantity + delta);
      item.quantity = Math.round(nextQty * 100) / 100;
      if (delta > 0) item.lastRestockedAt = Date.now();
    } else {
      if (req.body.name) item.name = cleanString(req.body.name);
      if (req.body.category) item.category = cleanString(req.body.category);
      if (req.body.unit) item.unit = cleanString(req.body.unit);
      if (req.body.quantity !== undefined) item.quantity = Math.max(0, Number(req.body.quantity));
      if (req.body.minThreshold !== undefined) item.minThreshold = Math.max(0, Number(req.body.minThreshold));
      if (req.body.costPerUnit !== undefined) item.costPerUnit = Math.max(0, Number(req.body.costPerUnit));
      if (req.body.supplier !== undefined) item.supplier = cleanString(req.body.supplier);
      item.lastRestockedAt = Date.now();
    }

    const saved = await item.save();
    res.json(saved);
  } catch (error) {
    res.status(400).json({ message: 'Error updating inventory item', error });
  }
});

// DELETE inventory item (Admin only)
router.delete('/:id', requireRole('admin'), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid inventory ID.' });
    }
    const deleted = await InventoryItemModel.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Inventory item not found.' });
    }
    res.json({ message: 'Inventory item deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting inventory item', error });
  }
});

export default router;

