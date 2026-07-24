import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User';
import Book from './models/Book';
import BorrowRequest from './models/BorrowRequest';
import WishlistItem from './models/WishlistItem';
import { demoBooks, demoBorrowRequests, demoUsers, demoWishlist } from './data/mockData';

dotenv.config();

let databaseAvailable = false;

export const isDatabaseAvailable = () => databaseAvailable;

const ensureCollectionIds = async (Model: any, prefix: string) => {
  const documents = await Model.find({ $or: [{ id: { $exists: false } }, { id: null }] });
  for (const document of documents) {
    const generatedId = `${prefix}${document._id.toString()}`;
    await Model.updateOne({ _id: document._id }, { $set: { id: generatedId } });
  }
};

export const connectDatabase = async () => {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shelfbridge';

  try {
    await mongoose.connect(mongoUri);
    databaseAvailable = true;
    await ensureCollectionIds(User, 'u');
    await ensureCollectionIds(Book, 'b');
    await ensureCollectionIds(BorrowRequest, 'r');
    await ensureCollectionIds(WishlistItem, 'w');
    await seedDemoData();
  } catch (error) {
    databaseAvailable = false;
    console.warn('MongoDB unavailable, continuing with demo data fallback.', error);
  }
};

const seedDemoData = async () => {
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    const passwordHash = await bcrypt.hash('Password123!', 10);
    const users = await User.insertMany(demoUsers.map((user) => ({
      ...user,
      id: user.id,
      passwordHash,
      _id: undefined
    })));

    const userByLegacyId = new Map(demoUsers.map((user, index) => [user.id, users[index]]));
    const userByName = new Map(users.map((user) => [user.name, user]));

    const books = demoBooks.map((book) => ({
      ...book,
      id: book.id,
      ownerId: book.ownerName ? userByName.get(book.ownerName)?.id : undefined,
      ownerName: book.ownerName
    }));

    await Book.insertMany(books);
    await BorrowRequest.insertMany(demoBorrowRequests.map((request) => ({
      ...request,
      id: request.id,
      requesterId: userByName.get(request.requesterName)?.id || request.requesterId,
      ownerId: userByName.get(request.ownerName || '')?.id || request.ownerId
    })));
    await WishlistItem.insertMany(demoWishlist.map((item) => ({
      ...item,
      id: item.id,
      userId: userByLegacyId.get(item.userId)?.id || item.userId
    })));
  }
};
