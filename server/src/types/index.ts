export type UserRole = 'Employee' | 'Book Owner' | 'Library Admin';

export interface User {
  id: string;
  name: string;
  email: string;
  department: string;
  role: UserRole;
  avatar: string;
  joinedDate: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  description: string;
  sourceType: 'library' | 'peer';
  ownerId?: string;
  ownerName?: string;
  availabilityStatus: 'available' | 'borrowed' | 'requested' | 'unavailable';
  coverImage?: string;
  condition?: string;
  lendingDurationDays?: number;
  wishlistCount: number;
  borrowCount: number;
  createdAt: string;
  rating?: number;
  review?: string;
}

export interface BorrowRequest {
  id: string;
  bookId: string;
  bookTitle: string;
  requesterId: string;
  requesterName: string;
  ownerId?: string;
  ownerName?: string;
  requestDate: string;
  dueDate: string;
  status: 'pending' | 'approved' | 'rejected' | 'returned' | 'overdue';
  notes?: string;
}

export interface WishlistItem {
  id: string;
  userId: string;
  bookId?: string;
  title: string;
  author: string;
  type: 'existing' | 'missing';
  reason?: string;
  upvotes: number;
  createdAt: string;
}
