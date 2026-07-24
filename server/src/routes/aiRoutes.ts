import { Router } from 'express';
import type { Response } from 'express';
import Book from '../models/Book';
import User from '../models/User';
import { generateBookSummary, generateReturnReminder, getRecommendations, naturalLanguageBookSearch } from '../services/aiService';
import { authenticate } from '../middleware/auth';
import type { AuthRequest } from '../middleware/auth';
import { isDatabaseAvailable } from '../db';
import { demoBooks, demoUsers } from '../data/mockData';

const router = Router();

router.post('/recommendations', authenticate, async (req: AuthRequest, res: Response) => {
  const { userId } = req.body;
  const recommendations = getRecommendations(userId || req.user.id);
  const books = isDatabaseAvailable()
    ? await Book.find({ title: { $in: recommendations } })
    : demoBooks.filter((book) => recommendations.includes(book.title));
  return res.json({ recommendations, books });
});

router.post('/search', authenticate, async (req: AuthRequest, res: Response) => {
  const { query } = req.body;
  const results = naturalLanguageBookSearch(query);
  const books = isDatabaseAvailable()
    ? await Book.find({ title: { $in: results } })
    : demoBooks.filter((book) => results.includes(book.title));
  return res.json({ query, results, books });
});

router.post('/reminder', authenticate, async (req: AuthRequest, res: Response) => {
  const { bookId, userId } = req.body;
  const book = isDatabaseAvailable() ? await Book.findById(bookId) : demoBooks.find((entry) => entry.id === bookId);
  const user = isDatabaseAvailable() ? await User.findById(userId || req.user.id) : demoUsers.find((entry) => entry.id === (userId || req.user.id));
  if (!book || !user) return res.status(404).json({ message: 'Book or user not found' });
  return res.json({ message: generateReturnReminder(book as any, user as any) });
});

router.post('/summary', authenticate, async (req: AuthRequest, res: Response) => {
  const { bookId } = req.body;
  const book = isDatabaseAvailable() ? await Book.findById(bookId) : demoBooks.find((entry) => entry.id === bookId);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  return res.json({ summary: generateBookSummary(book as any) });
});

import { handleLibraryChat } from "../services/libraryAgent";
router.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Message is required and must be a string."
      });
    }

    const response = await handleLibraryChat(message);

    return res.status(200).json(response);
  } catch (error) {
    console.error("AI chat error:", error);

    return res.status(500).json({
      error: "Something went wrong while processing chatbot request."
    });
  }
});

export default router;
