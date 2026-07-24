import { createContext } from 'react';
import type { Book, BorrowRequest, User, WishlistItem } from '../types';

interface AuthContextType {
  user: User | null;
  login: (email: string, password?: string) => Promise<boolean>;
  signup: (payload: { name: string; email: string; password: string; department: string; role?: User['role'] }) => Promise<boolean>;
  logout: () => void;
  books: Book[];
  addBook: (book: Omit<Book, 'id' | 'wishlistCount' | 'borrowCount' | 'createdAt'>) => Book;
  borrowRequests: BorrowRequest[];
  createBorrowRequest: (request: Omit<BorrowRequest, 'id' | 'status'>) => BorrowRequest;
  updateBorrowRequest: (requestId: string, status: BorrowRequest['status']) => void;
  wishlist: WishlistItem[];
  addWishlist: (item: Omit<WishlistItem, 'id' | 'upvotes' | 'createdAt'>) => void;
  upvoteWishlist: (itemId: string) => void;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  login: async () => false,
  signup: async () => false,
  logout: () => undefined,
  books: [],
  addBook: () => ({ id: '', title: '', author: '', category: '', description: '', sourceType: 'peer', availabilityStatus: 'available', wishlistCount: 0, borrowCount: 0, createdAt: '' }),
  borrowRequests: [],
  createBorrowRequest: () => ({ id: '', bookId: '', bookTitle: '', requesterId: '', requesterName: '', requestDate: '', dueDate: '', status: 'pending' }),
  updateBorrowRequest: () => undefined,
  wishlist: [],
  addWishlist: () => undefined,
  upvoteWishlist: () => undefined
});
