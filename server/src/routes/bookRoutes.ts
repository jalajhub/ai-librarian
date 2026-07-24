import { Router } from 'express';
import mongoose from 'mongoose';
import type { Request, Response } from 'express';
import Book from '../models/Book';
import { authenticate, authorize } from '../middleware/auth';
import type { AuthRequest } from '../middleware/auth';
import { isDatabaseAvailable } from '../db';
import { demoBooks } from '../data/mockData';
import { serializeList, serializeDocument } from '../utils/serialize';

const router = Router();

const findBookByReference = async (reference: string) => {
  const byId = await Book.findOne({ id: reference });
  if (byId) return byId;
  if (mongoose.isValidObjectId(reference)) {
    return Book.findById(reference);
  }
  return null;
};

router.get('/', async (_req: Request, res: Response) => {
  if (!isDatabaseAvailable()) {
    return res.json(demoBooks);
  }
  const books = await Book.find().sort({ createdAt: -1 });
  return res.json(serializeList(books));
});

router.get('/:id', async (req: Request, res: Response) => {
  if (!isDatabaseAvailable()) {
    const book = demoBooks.find((entry) => entry.id === req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    return res.json(book);
  }

  const book = await findBookByReference(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  return res.json(serializeDocument(book));
});

router.post('/', authenticate, authorize('Book Owner', 'Library Admin'), async (req: AuthRequest, res: Response) => {
  if (!isDatabaseAvailable()) {
    const newBook = {
      id: `b${demoBooks.length + 1}`,
      ...req.body,
      ownerId: req.user.id,
      ownerName: req.user.name,
      wishlistCount: 0,
      borrowCount: 0,
      createdAt: new Date().toISOString().slice(0, 10)
    };
    demoBooks.push(newBook as any);
    return res.status(201).json(newBook);
  }

  const newBook = await Book.create({
    ...req.body,
    id: req.body.id || `b${Date.now()}`,
    ownerId: req.user.id,
    ownerName: req.user.name,
    wishlistCount: 0,
    borrowCount: 0,
    createdAt: new Date().toISOString().slice(0, 10)
  });
  return res.status(201).json(serializeDocument(newBook));
});

router.put('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  if (!isDatabaseAvailable()) {
    const book = demoBooks.find((entry) => entry.id === req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    if (req.user.role !== 'Library Admin' && book.ownerId !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    Object.assign(book, req.body);
    return res.json(book);
  }

  const existingBook = await findBookByReference(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id);
  if (!existingBook) return res.status(404).json({ message: 'Book not found' });

  if (req.user.role !== 'Library Admin' && existingBook.ownerId !== req.user.id) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const updatedBook = await Book.findOneAndUpdate({ id: Array.isArray(req.params.id) ? req.params.id[0] : req.params.id }, req.body, { new: true });
  return res.json(serializeDocument(updatedBook));
});

router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  if (!isDatabaseAvailable()) {
    const index = demoBooks.findIndex((entry) => entry.id === req.params.id);
    if (index < 0) return res.status(404).json({ message: 'Book not found' });
    const book = demoBooks[index];
    if (req.user.role !== 'Library Admin' && book.ownerId !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    demoBooks.splice(index, 1);
    return res.status(204).send();
  }

  const existingBook = await findBookByReference(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id);
  if (!existingBook) return res.status(404).json({ message: 'Book not found' });

  if (req.user.role !== 'Library Admin' && existingBook.ownerId !== req.user.id) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  await Book.deleteOne({ id: Array.isArray(req.params.id) ? req.params.id[0] : req.params.id });
  return res.status(204).send();
});

export default router;
