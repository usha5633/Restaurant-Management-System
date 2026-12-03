import { Router } from 'express';
import { ReservationModel } from '../models/Reservation';
import { TableModel } from '../models/Table';
import { SettingsModel } from '../models/Settings';
import { requireAuth } from '../utils/auth';
import { cleanString, isValidObjectId } from '../utils/validation';
import type { ReservationStatus } from '../../types';

const router = Router();
const VALID_STATUSES: ReservationStatus[] = ['pending', 'confirmed', 'seated', 'completed', 'cancelled'];

// GET reservations (Admin/Staff see all; Customer sees own)
router.get('/', async (req, res) => {
  try {
    if (!req.authUser) {
      return res.json([]);
    }
    if (req.authUser.role === 'admin' || req.authUser.role === 'staff') {
      const list = await ReservationModel.find().sort({ date: -1, timeSlot: 1, createdAt: -1 });
      return res.json(list);
    }
    if (!isValidObjectId(req.authUser.userId)) {
      return res.json([]);
    }
    const list = await ReservationModel.find({
      $or: [{ customerId: req.authUser.userId }, { customerEmail: req.authUser.email }],
    }).sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    console.error('GET /api/reservations error:', error);
    res.status(500).json({ message: 'Error fetching reservations' });
  }
});

// POST create reservation
router.post('/', async (req, res) => {
  try {
    const settings = await SettingsModel.findOne();
    if (settings && !settings.acceptingReservations) {
      return res.status(400).json({ message: 'Table reservations are currently paused.' });
    }
    const customerName = cleanString(req.body.customerName) || req.authUser?.name || '';
    const customerPhone = cleanString(req.body.customerPhone);
    const customerEmail = cleanString(req.body.customerEmail) || req.authUser?.email || '';
    const guests = Number(req.body.guests);
    const date = cleanString(req.body.date);
    const timeSlot = cleanString(req.body.timeSlot);
    const specialRequests = cleanString(req.body.specialRequests);
    let tableNumber = cleanString(req.body.tableNumber);

    if (!customerName || !customerPhone || !date || !timeSlot || !Number.isFinite(guests) || guests < 1) {
      return res.status(400).json({
        message: 'Name, phone, date, time slot, and guest count are required.',
      });
    }

    // If tableNumber specified, check for conflicts on same date & timeSlot
    if (tableNumber) {
      const conflict = await ReservationModel.findOne({
        tableNumber,
        date,
        timeSlot,
        status: { $in: ['pending', 'confirmed', 'seated'] },
      });
      if (conflict) {
        return res.status(409).json({
          message: `Table ${tableNumber} is already reserved for ${date} at ${timeSlot}.`,
        });
      }
    } else {
      // Auto-assign best matching table if available
      const candidateTables = await TableModel.find({ capacity: { $gte: guests } }).sort({ capacity: 1 });
      for (const tbl of candidateTables) {
        const conflict = await ReservationModel.findOne({
          tableNumber: tbl.tableNumber,
          date,
          timeSlot,
          status: { $in: ['pending', 'confirmed', 'seated'] },
        });
        if (!conflict) {
          tableNumber = tbl.tableNumber;
          break;
        }
      }
    }

    const created = await new ReservationModel({
      customerId: req.authUser?.userId || undefined,
      customerName,
      customerPhone,
      customerEmail,
      tableNumber,
      guests,
      date,
      timeSlot,
      status: 'pending',
      specialRequests,
      createdAt: Date.now(),
    }).save();

    res.status(201).json(created);
  } catch (error) {
    res.status(400).json({ message: 'Error creating reservation', error });
  }
});

// PATCH update reservation status (Admin/Staff, or Customer cancelling own reservation)
router.patch('/:id', requireAuth, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid reservation ID.' });
    }
    const existing = await ReservationModel.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Reservation not found.' });
    }

    const isPrivileged = req.authUser!.role === 'admin' || req.authUser!.role === 'staff';
    const isOwner =
      (existing.customerId && existing.customerId.toString() === req.authUser!.userId) ||
      existing.customerEmail === req.authUser!.email;

    if (!isPrivileged && !isOwner) {
      return res.status(403).json({ message: 'Not authorized to modify this reservation.' });
    }

    const nextStatus = req.body.status as ReservationStatus;
    if (nextStatus !== undefined) {
      if (!VALID_STATUSES.includes(nextStatus)) {
        return res.status(400).json({ message: 'Invalid reservation status.' });
      }
      if (!isPrivileged && nextStatus !== 'cancelled') {
        return res.status(403).json({ message: 'Customers can only cancel their own reservations.' });
      }
      existing.status = nextStatus;
    }

    if (isPrivileged && req.body.tableNumber !== undefined) {
      existing.tableNumber = cleanString(req.body.tableNumber);
    }

    const saved = await existing.save();

    // Sync Table status when reservation changes
    if (saved.tableNumber) {
      if (saved.status === 'confirmed') {
        await TableModel.findOneAndUpdate({ tableNumber: saved.tableNumber }, { status: 'reserved' });
      } else if (saved.status === 'seated') {
        await TableModel.findOneAndUpdate({ tableNumber: saved.tableNumber }, { status: 'occupied' });
      } else if (saved.status === 'completed' || saved.status === 'cancelled') {
        await TableModel.findOneAndUpdate(
          { tableNumber: saved.tableNumber, status: { $in: ['reserved', 'occupied'] } },
          { status: 'available', currentOrderId: '' }
        );
      }
    }

    res.json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error updating reservation', error });
  }
});

export default router;

