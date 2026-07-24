import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { demoUsers } from '../data/mockData';
import { isDatabaseAvailable } from '../db';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

export interface AuthRequest extends Request {
  user?: any;
}

const normalizeUser = (user: any) => {
  if (!user) return null;
  const plainUser = user.toObject ? user.toObject() : user;
  const { passwordHash, ...rest } = plainUser;
  return {
    ...rest,
    id: rest._id?.toString() || rest.id
  };
};

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const token = authHeader.slice(7);
    const payload = jwt.verify(token, JWT_SECRET) as { userId: string };

    if (!isDatabaseAvailable()) {
      const fallbackUser = demoUsers.find((entry) => entry.id === payload.userId);
      if (!fallbackUser) {
        return res.status(401).json({ message: 'User not found' });
      }

      req.user = normalizeUser({ ...fallbackUser, _id: fallbackUser.id });
      return next();
    }

    const user = await User.findById(payload.userId);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = normalizeUser(user);
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

export const authorize = (...roles: string[]) => (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  return next();
};
