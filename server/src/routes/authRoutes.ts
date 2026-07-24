import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { demoUsers } from '../data/mockData';
import { isDatabaseAvailable } from '../db';
import { serializeDocument } from '../utils/serialize';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

const buildUserResponse = (user: any) => {
  const safeUser = { ...user };
  delete safeUser.passwordHash;
  return safeUser;
};

router.post('/signup', async (req, res) => {
  if (!isDatabaseAvailable()) {
    const existing = demoUsers.find((entry) => entry.email === req.body.email);
    if (existing) return res.status(409).json({ message: 'User already exists' });

    const demoUser = {
      id: `u${demoUsers.length + 1}`,
      name: req.body.name,
      email: req.body.email,
      department: req.body.department,
      role: req.body.role || 'Employee',
      avatar: req.body.name?.slice(0, 2).toUpperCase() || 'U',
      joinedDate: new Date().toISOString().slice(0, 10)
    };
    demoUsers.push(demoUser as any);
    const token = jwt.sign({ userId: demoUser.id }, JWT_SECRET, { expiresIn: '7d' });
    return res.status(201).json({ token, user: demoUser });
  }

  try {
    const { name, email, password, department, role = 'Employee', avatar = 'U' } = req.body;

    if (!name || !email || !password || !department) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'User already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      id: `u${Date.now()}`,
      name,
      email,
      passwordHash,
      department,
      role,
      avatar,
      joinedDate: new Date().toISOString().slice(0, 10)
    });

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    const plainUser = user.toObject();
    const safeUser = buildUserResponse(plainUser);

    return res.status(201).json({ token, user: safeUser });
  } catch (error) {
    return res.status(500).json({ message: 'Signup failed' });
  }
});

router.post('/login', async (req, res) => {
  if (!isDatabaseAvailable()) {
    const demoUser = demoUsers.find((entry) => entry.email === req.body.email);
    if (!demoUser) return res.status(404).json({ message: 'User not found' });
    const token = jwt.sign({ userId: demoUser.id }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ token, user: demoUser });
  }

  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    const plainUser = user.toObject();
    const safeUser = buildUserResponse(plainUser);

    return res.json({ token, user: safeUser });
  } catch (error) {
    return res.status(500).json({ message: 'Login failed' });
  }
});

router.get('/me', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) return res.status(401).json({ message: 'Unauthorized' });

  if (!isDatabaseAvailable()) {
    const token = authHeader.slice(7);
    const payload = jwt.verify(token, JWT_SECRET) as { userId: string };
    const demoUser = demoUsers.find((entry) => entry.id === payload.userId);
    if (!demoUser) return res.status(404).json({ message: 'User not found' });
    return res.json({ user: demoUser });
  }

  try {
    const token = authHeader.slice(7);
    const payload = jwt.verify(token, JWT_SECRET) as { userId: string };
    const user = await User.findOne({ id: payload.userId }) || await User.findById(payload.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const plainUser = user.toObject();
    const safeUser = buildUserResponse(plainUser);
    return res.json({ user: serializeDocument(safeUser) });
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
});

export default router;
