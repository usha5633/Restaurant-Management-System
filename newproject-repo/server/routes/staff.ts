import { Router } from 'express';
import { UserModel } from '../models/User';
import { hashPassword, requireRole } from '../utils/auth';
import { cleanString, isValidEmail, isValidObjectId } from '../utils/validation';

const router = Router();

// GET all staff members (Admin only)
router.get('/', requireRole('admin'), async (_req, res) => {
  try {
    const staff = await UserModel.find({ role: { $in: ['staff', 'admin'] } }).sort({ createdAt: -1 });
    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching staff', error });
  }
});

// POST add a new staff member (Admin only)
router.post('/', requireRole('admin'), async (req, res) => {
  try {
    const name = cleanString(req.body.name);
    const email = cleanString(req.body.email).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : 'staff123';
    const phone = cleanString(req.body.phone);
    const position = cleanString(req.body.position) || 'Server';
    const shift = ['Morning', 'Evening', 'Full-Day'].includes(req.body.shift)
      ? req.body.shift
      : 'Full-Day';

    if (!name || !isValidEmail(email) || password.length < 6) {
      return res.status(400).json({
        message: 'Valid name, email, and password (min 6 chars) are required.',
      });
    }

    const existing = await UserModel.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const created = await new UserModel({
      name,
      email,
      passwordHash: hashPassword(password),
      role: 'staff',
      phone,
      staffDetails: {
        position,
        shift,
        phone,
        status: 'active',
        joinedAt: Date.now(),
      },
      createdAt: Date.now(),
    }).save();

    res.status(201).json(created.toJSON());
  } catch (error) {
    res.status(400).json({ message: 'Error creating staff member', error });
  }
});

// PATCH update staff details (Admin only)
router.patch('/:id', requireRole('admin'), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid staff ID.' });
    }
    const staff = await UserModel.findById(req.params.id);
    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found.' });
    }

    if (req.body.name) staff.name = cleanString(req.body.name);
    if (req.body.phone !== undefined) staff.phone = cleanString(req.body.phone);
    if (req.body.password && typeof req.body.password === 'string' && req.body.password.length >= 6) {
      staff.passwordHash = hashPassword(req.body.password);
    }

    const currentDetails = staff.staffDetails || {
      position: 'Server',
      shift: 'Full-Day' as const,
      status: 'active' as const,
      joinedAt: Date.now(),
    };
    staff.staffDetails = {
      position: req.body.position ? cleanString(req.body.position) : currentDetails.position,
      shift: ['Morning', 'Evening', 'Full-Day'].includes(req.body.shift)
        ? req.body.shift
        : currentDetails.shift,
      phone: req.body.phone !== undefined ? cleanString(req.body.phone) : currentDetails.phone,
      status: ['active', 'on-leave', 'inactive'].includes(req.body.status)
        ? req.body.status
        : currentDetails.status,
      joinedAt: currentDetails.joinedAt || Date.now(),
    };

    const saved = await staff.save();
    res.json(saved.toJSON());
  } catch (error) {
    res.status(400).json({ message: 'Error updating staff member', error });
  }
});

// DELETE remove staff member (Admin only, cannot delete self)
router.delete('/:id', requireRole('admin'), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid staff ID.' });
    }
    if (req.params.id === req.authUser!.userId) {
      return res.status(400).json({ message: 'You cannot delete your own admin account.' });
    }
    const deleted = await UserModel.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Staff member not found.' });
    }
    res.json({ message: 'Staff member removed.' });
  } catch (error) {
    res.status(500).json({ message: 'Error removing staff member', error });
  }
});

export default router;

