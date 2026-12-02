import { Router } from 'express';
import { TableModel } from '../models/Table';
import { requireRole } from '../utils/auth';
import { cleanString, isValidObjectId } from '../utils/validation';
import type { TableLocation, TableStatus } from '../../types';

const router = Router();
const VALID_LOCATIONS: TableLocation[] = ['Indoor', 'Patio', 'VIP', 'Window'];
const VALID_STATUSES: TableStatus[] = ['available', 'occupied', 'reserved'];

// GET all tables (Public so customers can pick available dine-in tables)
router.get('/', async (_req, res) => {
  try {
    const tables = await TableModel.find().sort({ tableNumber: 1 });
    res.json(tables);
  } catch (error) {
    console.error('GET /api/tables error:', error);
    res.status(500).json({ message: 'Error fetching tables' });
  }
});

// POST create table (Admin only)
router.post('/', requireRole('admin'), async (req, res) => {
  try {
    const tableNumber = cleanString(req.body.tableNumber);
    const capacity = Number(req.body.capacity);
    const location: TableLocation = VALID_LOCATIONS.includes(req.body.location)
      ? req.body.location
      : 'Indoor';

    if (!tableNumber || !Number.isFinite(capacity) || capacity < 1) {
      return res.status(400).json({ message: 'Table number and valid capacity are required.' });
    }

    const existing = await TableModel.findOne({ tableNumber });
    if (existing) {
      return res.status(409).json({ message: `Table ${tableNumber} already exists.` });
    }

    const created = await new TableModel({ tableNumber, capacity, location, status: 'available' }).save();
    res.status(201).json(created);
  } catch (error) {
    res.status(400).json({ message: 'Error creating table', error });
  }
});

// PATCH update table status or details (Admin or Staff)
router.patch('/:id', requireRole('admin', 'staff'), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid table ID.' });
    }
    const updates: Record<string, unknown> = {};
    if (req.body.status !== undefined) {
      if (!VALID_STATUSES.includes(req.body.status)) {
        return res.status(400).json({ message: 'Invalid table status.' });
      }
      updates.status = req.body.status;
      if (req.body.status === 'available') {
        updates.currentOrderId = '';
      }
    }
    if (req.body.capacity !== undefined && Number(req.body.capacity) > 0) {
      updates.capacity = Number(req.body.capacity);
    }
    if (req.body.location !== undefined && VALID_LOCATIONS.includes(req.body.location)) {
      updates.location = req.body.location;
    }

    const updated = await TableModel.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!updated) {
      return res.status(404).json({ message: 'Table not found.' });
    }
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating table', error });
  }
});

// DELETE table (Admin only)
router.delete('/:id', requireRole('admin'), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid table ID.' });
    }
    const deleted = await TableModel.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Table not found.' });
    }
    res.json({ message: 'Table deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting table', error });
  }
});

export default router;

