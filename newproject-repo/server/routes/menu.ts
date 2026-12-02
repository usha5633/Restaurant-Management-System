import { Router } from 'express';
import { MenuItemModel } from '../models/MenuItem';
import { CategoryModel } from '../models/Category';
import { requireRole } from '../utils/auth';
import { cleanString, isValidObjectId } from '../utils/validation';

const router = Router();

// GET all menu items (supports optional query filters)
router.get('/', async (req, res) => {
  try {
    const filter: Record<string, unknown> = {};
    if (typeof req.query.category === 'string' && req.query.category && req.query.category !== 'All') {
      filter.category = req.query.category;
    }
    if (req.query.availableOnly === 'true') {
      filter.isAvailable = true;
    }
    const items = await MenuItemModel.find(filter).sort({ category: 1, name: 1 });
    res.json(items);
  } catch (error) {
    console.error('GET /api/menu error:', error);
    res.status(500).json({ message: 'Error fetching menu items' });
  }
});

// POST a new menu item (Admin only)
router.post('/', requireRole('admin'), async (req, res) => {
  try {
    const name = cleanString(req.body.name);
    const description = cleanString(req.body.description);
    const category = cleanString(req.body.category);
    const imageUrl = cleanString(req.body.imageUrl) || '/images/food-fallback.svg';
    const price = Number(req.body.price);
    const isVeg = req.body.isVeg !== undefined ? Boolean(req.body.isVeg) : true;
    const isAvailable = req.body.isAvailable !== undefined ? Boolean(req.body.isAvailable) : true;
    const prepTimeMins = Number(req.body.prepTimeMins) || 15;
    const tags = Array.isArray(req.body.tags)
      ? req.body.tags.map((t: unknown) => cleanString(t)).filter(Boolean)
      : [];

    if (!name || !description || !category || Number.isNaN(price) || price <= 0) {
      return res.status(400).json({
        message: 'Name, description, category, and a positive price are required.',
      });
    }

    // Ensure category exists in Category collection
    await CategoryModel.findOneAndUpdate(
      { name: category },
      { $setOnInsert: { name, description: `${category} dishes`, isActive: true } },
      { upsert: true }
    );

    const newItem = new MenuItemModel({
      name,
      description,
      price,
      imageUrl,
      category,
      isVeg,
      isAvailable,
      prepTimeMins,
      tags,
    });
    const savedItem = await newItem.save();
    res.status(201).json(savedItem);
  } catch (error) {
    res.status(400).json({ message: 'Error adding menu item', error });
  }
});

// PUT to update a menu item (Admin only)
router.put('/:id', requireRole('admin'), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid menu item ID.' });
    }

    const name = cleanString(req.body.name);
    const description = cleanString(req.body.description);
    const category = cleanString(req.body.category);
    const imageUrl = cleanString(req.body.imageUrl);
    const price = Number(req.body.price);

    if (!name || !description || !category || Number.isNaN(price) || price <= 0) {
      return res.status(400).json({
        message: 'Name, description, category, and a positive price are required.',
      });
    }

    await CategoryModel.findOneAndUpdate(
      { name: category },
      { $setOnInsert: { name, description: `${category} dishes`, isActive: true } },
      { upsert: true }
    );

    const updateFields: Record<string, unknown> = {
      name,
      description,
      price,
      category,
      isVeg: req.body.isVeg !== undefined ? Boolean(req.body.isVeg) : true,
      isAvailable: req.body.isAvailable !== undefined ? Boolean(req.body.isAvailable) : true,
      prepTimeMins: Number(req.body.prepTimeMins) || 15,
    };
    if (imageUrl) updateFields.imageUrl = imageUrl;
    if (Array.isArray(req.body.tags)) {
      updateFields.tags = req.body.tags.map((t: unknown) => cleanString(t)).filter(Boolean);
    }

    const updatedItem = await MenuItemModel.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true }
    );
    if (!updatedItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }
    res.json(updatedItem);
  } catch (error) {
    res.status(400).json({ message: 'Error updating menu item', error });
  }
});

// PATCH toggle availability (Admin or Staff)
router.patch('/:id/availability', requireRole('admin', 'staff'), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid menu item ID.' });
    }
    const item = await MenuItemModel.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Menu item not found' });
    }
    item.isAvailable = req.body.isAvailable !== undefined ? Boolean(req.body.isAvailable) : !item.isAvailable;
    const saved = await item.save();
    res.json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error updating availability', error });
  }
});

// DELETE a menu item (Admin only)
router.delete('/:id', requireRole('admin'), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid menu item ID.' });
    }
    const deletedItem = await MenuItemModel.findByIdAndDelete(req.params.id);
    if (!deletedItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }
    res.json({ message: 'Menu item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting menu item', error });
  }
});

export default router;
