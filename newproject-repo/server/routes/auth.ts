import { Router } from 'express';
import { UserModel } from '../models/User';
import {
  hashPassword,
  verifyPassword,
  createAuthToken,
  requireAuth,
} from '../utils/auth';
import { cleanString, isValidEmail } from '../utils/validation';

const router = Router();

// POST /api/auth/register - Customer registration
router.post('/register', async (req, res) => {
  try {
    const name = cleanString(req.body.name);
    const email = cleanString(req.body.email).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const phone = cleanString(req.body.phone);
    const address = cleanString(req.body.address);

    if (!name || name.length < 2) {
      return res.status(400).json({ message: 'Name must be at least 2 characters.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existing = await UserModel.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = new UserModel({
      name,
      email,
      passwordHash: hashPassword(password),
      role: 'customer',
      phone,
      address,
      createdAt: Date.now(),
    });

    const saved = await user.save();
    const userJson = saved.toJSON();
    const token = createAuthToken({
      id: userJson.id,
      email: userJson.email,
      name: userJson.name,
      role: userJson.role,
    });

    res.status(201).json({ user: userJson, token });
  } catch (error) {
    res.status(500).json({ message: 'Registration failed.', error });
  }
});

// POST /api/auth/login - Unified login for customer, staff, and admin
router.post('/login', async (req, res) => {
  try {
    const email = cleanString(req.body.email).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const portalOnly = Boolean(req.body.portalOnly);

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ message: 'Valid email and password are required.' });
    }

    const user = await UserModel.findOne({ email });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (portalOnly && user.role === 'customer') {
      return res.status(403).json({ message: 'Portal login is restricted to Staff and Administrators.' });
    }

    if (user.role === 'staff' && user.staffDetails?.status === 'inactive') {
      return res.status(403).json({ message: 'This staff account is currently inactive.' });
    }

    const userJson = user.toJSON();
    const token = createAuthToken({
      id: userJson.id,
      email: userJson.email,
      name: userJson.name,
      role: userJson.role,
    });

    res.json({ user: userJson, token });
  } catch (error) {
    res.status(500).json({ message: 'Login failed.', error });
  }
});

// GET /api/auth/me - Fetch authenticated user profile
router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await UserModel.findById(req.authUser!.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json(user.toJSON());
  } catch (error) {
    res.status(500).json({ message: 'Failed to load profile.', error });
  }
});

// PATCH /api/auth/me - Update authenticated user profile
router.patch('/me', requireAuth, async (req, res) => {
  try {
    const name = cleanString(req.body.name);
    const phone = cleanString(req.body.phone);
    const address = cleanString(req.body.address);

    const updates: Record<string, string> = {};
    if (name) updates.name = name;
    if (req.body.phone !== undefined) updates.phone = phone;
    if (req.body.address !== undefined) updates.address = address;

    const updated = await UserModel.findByIdAndUpdate(
      req.authUser!.userId,
      updates,
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json(updated.toJSON());
  } catch (error) {
    res.status(500).json({ message: 'Failed to update profile.', error });
  }
});

export default router;

