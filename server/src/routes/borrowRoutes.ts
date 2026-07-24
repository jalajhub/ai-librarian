import { Router } from 'express';
import mongoose from 'mongoose';
import type { Response } from 'express';
import Book from '../models/Book';
import BorrowRequest from '../models/BorrowRequest';
import { authenticate } from '../middleware/auth';
import type { AuthRequest } from '../middleware/auth';
import { isDatabaseAvailable } from '../db';
import { demoBorrowRequests, demoBooks } from '../data/mockData';
import { serializeDocument, serializeList } from '../utils/serialize';

const router = Router();

const findBookByReference = async (reference: string) => {
  const byId = await Book.findOne({ id: reference });
  if (byId) return byId;
  if (mongoose.isValidObjectId(reference)) {
    return Book.findById(reference);
  }
  return null;
};

const findBorrowRequestByReference = async (
  reference: string | string[]
) => {
  const id = Array.isArray(reference) ? reference[0] : reference;

  const byId = await BorrowRequest.findOne({ id });
  if (byId) return byId;

  if (mongoose.isValidObjectId(id)) {
    return BorrowRequest.findById(id);
  }

  return null;
};

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  if (!isDatabaseAvailable()) {
    const filter = req.user.role === 'Library Admin' ? demoBorrowRequests : demoBorrowRequests.filter((item) => item.requesterId === req.user.id || item.ownerId === req.user.id);
    return res.json(filter);
  }

  const filter = req.user.role === 'Library Admin' ? {} : { $or: [{ requesterId: req.user.id }, { ownerId: req.user.id }] };
  const requests = await BorrowRequest.find(filter).sort({ createdAt: -1 });
  return res.json(serializeList(requests));
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  const bookId = req.body?.bookId || req.body?.book?.id;
  if (!bookId) {
    return res.status(400).json({ message: 'bookId is required' });
  }

  if (!isDatabaseAvailable()) {
    const request = {
      id: req.body.id || `r${demoBorrowRequests.length + 1}`,
      ...req.body,
      bookId,
      requesterId: req.user.id,
      requesterName: req.user.name,
      status: 'pending',
      requestDate: new Date().toISOString().slice(0, 10),
      dueDate: req.body.dueDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    };
    demoBorrowRequests.push(request as any);
    const book = demoBooks.find((entry) => entry.id === request.bookId);
    if (book) book.availabilityStatus = 'requested';
    return res.status(201).json(request);
  }

  const request = await BorrowRequest.create({
    ...req.body,
    id: req.body.id || `r${Date.now()}`,
    bookId,
    requesterId: req.user.id,
    requesterName: req.user.name,
    status: 'pending',
    requestDate: new Date().toISOString().slice(0, 10),
    dueDate: req.body.dueDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  });

  const book = await findBookByReference(bookId);
  if (book) {
    await Book.updateOne({ _id: book._id }, { availabilityStatus: 'requested' });
  }
  return res.status(201).json(serializeDocument(request));
});

router.put('/:id/approve', authenticate, async (req: AuthRequest, res: Response) => {
  if (!isDatabaseAvailable()) {
    const request = demoBorrowRequests.find((entry) => entry.id === req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    const book = demoBooks.find((entry) => entry.id === request.bookId);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    if (req.user.role !== 'Library Admin' && book.ownerId !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    request.status = 'approved';
    book.availabilityStatus = 'borrowed';

    return res.json(request);
  }

  const request = await findBorrowRequestByReference(req.params.id);
  if (!request) return res.status(404).json({ message: 'Request not found' });

  const book = await findBookByReference(request.bookId);
  if (!book) return res.status(404).json({ message: 'Book not found' });

  if (req.user.role !== 'Library Admin' && book.ownerId !== req.user.id) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  request.status = 'approved';
  await request.save();

  await Book.updateOne({ _id: book._id }, { availabilityStatus: 'borrowed' });

  return res.json(serializeDocument(request));
});

router.put('/:id/reject', authenticate, async (req: AuthRequest, res: Response) => {
  if (!isDatabaseAvailable()) {
    const request = demoBorrowRequests.find((entry) => entry.id === req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    const book = demoBooks.find((entry) => entry.id === request.bookId);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    if (req.user.role !== 'Library Admin' && book.ownerId !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    request.status = 'rejected';
    book.availabilityStatus = 'available';
    return res.json(request);
  }

  const request = await findBorrowRequestByReference(req.params.id);
  if (!request) return res.status(404).json({ message: 'Request not found' });

  const book = await findBookByReference(request.bookId);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  if (req.user.role !== 'Library Admin' && book.ownerId !== req.user.id) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  request.status = 'rejected';
  await request.save();
  if (book) {
    await Book.updateOne({ _id: book._id }, { availabilityStatus: 'available' });
  }
  return res.json(serializeDocument(request));
});

router.put('/:id/return', authenticate, async (req: AuthRequest, res: Response) => {
  if (!isDatabaseAvailable()) {
    const request = demoBorrowRequests.find((entry) => entry.id === req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    const book = demoBooks.find((entry) => entry.id === request.bookId);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    if (req.user.role !== 'Library Admin' && book.ownerId !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    request.status = 'returned';
    book.availabilityStatus = 'available';
    return res.json(request);
  }

  const request = await findBorrowRequestByReference(req.params.id);
  if (!request) return res.status(404).json({ message: 'Request not found' });

  const book = await findBookByReference(request.bookId);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  if (req.user.role !== 'Library Admin' && book.ownerId !== req.user.id) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  request.status = 'returned';
  await request.save();
  if (book) {
    await Book.updateOne({ _id: book._id }, { availabilityStatus: 'available' });
  }
  return res.json(serializeDocument(request));
});

export default router;