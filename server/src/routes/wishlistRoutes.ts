import { Router } from 'express';
import type { Response } from 'express';
import WishlistItem from '../models/WishlistItem';
import { authenticate } from '../middleware/auth';
import type { AuthRequest } from '../middleware/auth';
import { isDatabaseAvailable } from '../db';
import { demoWishlist } from '../data/mockData';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  if (!isDatabaseAvailable()) {
    return res.json(demoWishlist.filter((item) => item.userId === req.user.id));
  }
  const items = await WishlistItem.find({ userId: req.user.id }).sort({ createdAt: -1 });
  return res.json(items);
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  if (!isDatabaseAvailable()) {
    const item = {
      id: `w${demoWishlist.length + 1}`,
      ...req.body,
      userId: req.user.id,
      upvotes: 1,
      createdAt: new Date().toISOString().slice(0, 10)
    };
    demoWishlist.push(item as any);
    return res.status(201).json(item);
  }

  const item = await WishlistItem.create({
    ...req.body,
    userId: req.user.id,
    upvotes: 1,
    createdAt: new Date().toISOString().slice(0, 10)
  });
  return res.status(201).json(item);
});

router.put('/:id/upvote', authenticate, async (req: AuthRequest, res: Response) => {
  if (!isDatabaseAvailable()) {
    const item = demoWishlist.find((entry) => entry.id === req.params.id);
    if (!item) return res.status(404).json({ message: 'Wishlist item not found' });
    item.upvotes += 1;
    return res.json(item);
  }

  const item = await WishlistItem.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Wishlist item not found' });
  item.upvotes += 1;
  await item.save();
  return res.json(item);
});

router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  if (!isDatabaseAvailable()) {
    const index = demoWishlist.findIndex((entry) => entry.id === req.params.id);
    if (index < 0) return res.status(404).json({ message: 'Wishlist item not found' });
    const item = demoWishlist[index];
    if (item.userId !== req.user.id && req.user.role !== 'Library Admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    demoWishlist.splice(index, 1);
    return res.status(204).send();
  }

  const item = await WishlistItem.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Wishlist item not found' });
  if (item.userId !== req.user.id && req.user.role !== 'Library Admin') {
    return res.status(403).json({ message: 'Forbidden' });
  }

  await WishlistItem.findByIdAndDelete(req.params.id);
  return res.status(204).send();
});

export default router;
