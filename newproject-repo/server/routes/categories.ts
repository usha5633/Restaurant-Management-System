import { Router } from 'express';
import { CategoryModel } from '../models/Category';
import { MenuItemModel } from '../models/MenuItem';
import { requireRole } from '../utils/auth';
import { cleanString, isValidObjectId } from '../utils/validation';

const router = Router();

// GET all categories with live menu item count
router.get('/', async (_req, res) => {
  try {
    const [categories, items] = await Promise.all([
      CategoryModel.find().sort({ displayOrder: 1, name: 1 }),
      MenuItemModel.find({}, 'category'),
    ]);

    const counts: Record<string, number> = {};
    items.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });

    const result = categories.map((cat) => ({
      ...cat.toJSON(),
      itemCount: counts[cat.name] || 0,
    }));

    res.json(result);
  } catch (error) {
    console.error('GET /api/categories error:', error);
    res.status(500).json({ message: 'Error fetching categories' });
  }
});

// POST create category (Admin only)
router.post('/', requireRole('admin'), async (req, res) => {
  try {
    const name = cleanString(req.body.name);
    const description = cleanString(req.body.description);
    const displayOrder = Number(req.body.displayOrder) || 0;
    const isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : true;

    if (!name) {
      return res.status(400).json({ message: 'Category name is required.' });
    }

    const existing = await CategoryModel.findOne({ name: new RegExp(`^${name}$`, 'i') });
    if (existing) {
      return res.status(409).json({ message: 'Category already exists.' });
    }

    const created = await new CategoryModel({ name, description, displayOrder, isActive }).save();
    res.status(201).json({ ...created.toJSON(), itemCount: 0 });
  } catch (error) {
    res.status(400).json({ message: 'Error creating category', error });
  }
});

// PUT update category (Admin only)
router.put('/:id', requireRole('admin'), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid category ID.' });
    }
    const existing = await CategoryModel.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    const oldName = existing.name;
    const name = cleanString(req.body.name) || oldName;
    const description = req.body.description !== undefined ? cleanString(req.body.description) : existing.description;
    const displayOrder = req.body.displayOrder !== undefined ? Number(req.body.displayOrder) : existing.displayOrder;
    const isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : existing.isActive;

    existing.name = name;
    existing.description = description;
    existing.displayOrder = displayOrder;
    existing.isActive = isActive;
    const saved = await existing.save();

    if (oldName !== name) {
      await MenuItemModel.updateMany({ category: oldName }, { category: name });
    }

    const count = await MenuItemModel.countDocuments({ category: name });
    res.json({ ...saved.toJSON(), itemCount: count });
  } catch (error) {
    res.status(400).json({ message: 'Error updating category', error });
  }
});

// DELETE category (Admin only)
router.delete('/:id', requireRole('admin'), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid category ID.' });
    }
    const category = await CategoryModel.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }
    const itemCount = await MenuItemModel.countDocuments({ category: category.name });
    if (itemCount > 0) {
      return res.status(400).json({
        message: `Cannot delete "${category.name}" while ${itemCount} menu item(s) belong to it.`,
      });
    }
    await CategoryModel.findByIdAndDelete(req.params.id);
    res.json({ message: 'Category deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting category', error });
  }
});

export default router;

