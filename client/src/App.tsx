import { Route, Routes, Navigate } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import Dashboard from './pages/Dashboard';
import Catalogue from './pages/Catalogue';
import BookDetails from './pages/BookDetails';
import AddBook from './pages/AddBook';
import BorrowRequests from './pages/BorrowRequests';
import Wishlist from './pages/Wishlist';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Navbar from './components/Navbar';
import { AuthContext } from './context/AuthContext';
import type { Book, BorrowRequest, User, WishlistItem } from './types';
import LibraryChatbot from "./components/LibraryChatbot";


const API_BASE = 'http://localhost:4000/api';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [borrowRequests, setBorrowRequests] = useState<BorrowRequest[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const requestJson = async (path: string, options: RequestInit = {}) => {
    const token = localStorage.getItem('shelfbridge-token');
    const headers = new Headers(options.headers);
    headers.set('Content-Type', 'application/json');
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(data?.message || 'Request failed');
    }
    return data;
  };

  const loadDashboardData = async () => {
    try {
      const [booksData, borrowData, wishlistData] = await Promise.all([
        requestJson('/books'),
        requestJson('/borrow-requests'),
        requestJson('/wishlist')
      ]);
      setBooks(booksData || []);
      setBorrowRequests(borrowData || []);
      setWishlist(wishlistData || []);
    } catch (error) {
      console.error('Failed to load dashboard data', error);
    }
  };

  useEffect(() => {
    const storedUserValue = localStorage.getItem('shelfbridge-user');

    const bootstrap = async () => {
      const token = localStorage.getItem('shelfbridge-token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const authResponse = await requestJson('/auth/me');
        const nextUser = authResponse?.user as User | undefined;
        if (nextUser) {
          setUser(nextUser);
          localStorage.setItem('shelfbridge-user', JSON.stringify(nextUser));
          await loadDashboardData();
        }
      } catch (error) {
        console.error('Session restore failed', error);
        localStorage.removeItem('shelfbridge-token');
        localStorage.removeItem('shelfbridge-user');
      } finally {
        setIsLoading(false);
      }
    };

    if (storedUserValue) {
      try {
        setUser(JSON.parse(storedUserValue));
      } catch {
        localStorage.removeItem('shelfbridge-user');
      }
    }

    void bootstrap();
  }, []);

  const login = async (email: string, password = 'Password123!') => {
    try {
      const response = await requestJson('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      const nextUser = response?.user as User | undefined;
      if (!nextUser) return false;

      localStorage.setItem('shelfbridge-token', response.token);
      localStorage.setItem('shelfbridge-user', JSON.stringify(nextUser));
      setUser(nextUser);
      await loadDashboardData();
      return true;
    } catch (error) {
      console.error('Login failed', error);
      return false;
    }
  };

  const signup = async (payload: { name: string; email: string; password: string; department: string; role?: User['role'] }) => {
    try {
      const response = await requestJson('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      const nextUser = response?.user as User | undefined;
      if (!nextUser) return false;

      localStorage.setItem('shelfbridge-token', response.token);
      localStorage.setItem('shelfbridge-user', JSON.stringify(nextUser));
      setUser(nextUser);
      await loadDashboardData();
      return true;
    } catch (error) {
      console.error('Signup failed', error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('shelfbridge-user');
    localStorage.removeItem('shelfbridge-token');
  };

  const addBook = (book: Omit<Book, 'id' | 'wishlistCount' | 'borrowCount' | 'createdAt'>) => {
    const newBook: Book = {
      ...book,
      id: `b${books.length + 1}`,
      wishlistCount: 0,
      borrowCount: 0,
      createdAt: new Date().toISOString().slice(0, 10)
    } as Book;
    setBooks((prev) => [newBook, ...prev]);
    void requestJson('/books', {
      method: 'POST',
      body: JSON.stringify({ ...book, createdAt: newBook.createdAt })
    }).catch(() => undefined);
    return newBook;
  };

  const createBorrowRequest = (request: Omit<BorrowRequest, 'id' | 'status'>) => {
    const newRequest: BorrowRequest = {
      ...request,
      id: `r${borrowRequests.length + 1}`,
      status: 'pending'
    };
    setBorrowRequests((prev) => [newRequest, ...prev]);
    setBooks((prev) => prev.map((book) => book.id === request.bookId ? { ...book, availabilityStatus: 'requested' } : book));
    void requestJson('/borrow-requests', {
      method: 'POST',
      body: JSON.stringify({ ...request, requestDate: new Date().toISOString().slice(0, 10), dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10) })
    }).catch(() => undefined);
    return newRequest;
  };

  const updateBorrowRequest = (requestId: string, status: BorrowRequest['status']) => {
    setBorrowRequests((prev) => prev.map((request) => request.id === requestId ? { ...request, status } : request));
    setBooks((prev) => prev.map((book) => {
      const request = borrowRequests.find((entry) => entry.id === requestId);
      if (request && book.id === request.bookId) {
        return { ...book, availabilityStatus: status === 'returned' ? 'available' : status === 'approved' ? 'borrowed' : 'available' };
      }
      return book;
    }));
    const action = status === 'approved' ? 'approve' : status === 'rejected' ? 'reject' : 'return';
    void requestJson(`/borrow-requests/${requestId}/${action}`, { method: 'PUT' }).catch(() => undefined);
  };

  const addWishlist = (item: Omit<WishlistItem, 'id' | 'upvotes' | 'createdAt'>) => {
    const newItem: WishlistItem = {
      ...item,
      id: `w${wishlist.length + 1}`,
      upvotes: 1,
      createdAt: new Date().toISOString().slice(0, 10)
    };
    setWishlist((prev) => [newItem, ...prev]);
    void requestJson('/wishlist', {
      method: 'POST',
      body: JSON.stringify({ ...item, createdAt: newItem.createdAt })
    }).catch(() => undefined);
  };

  const upvoteWishlist = (itemId: string) => {
    setWishlist((prev) => prev.map((item) => item.id === itemId ? { ...item, upvotes: item.upvotes + 1 } : item));
    void requestJson(`/wishlist/${itemId}/upvote`, { method: 'PUT' }).catch(() => undefined);
  };

  const value = useMemo(() => ({ user, login, signup, logout, books, addBook, borrowRequests, createBorrowRequest, updateBorrowRequest, wishlist, addWishlist, upvoteWishlist }), [user, books, borrowRequests, wishlist]);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading your shelf...</div>;

  return (
    <AuthContext.Provider value={value}>
      {!user ? (
        <Login />
      ) : (
        <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#fff7ed,_#f8fafc)] text-slate-800">
          <Navbar />
          <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/catalogue" element={<Catalogue />} />
              <Route path="/books/:id" element={<BookDetails />} />
              <Route path="/add-book" element={<AddBook />} />
              <Route path="/borrow-requests" element={<BorrowRequests />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          
          <LibraryChatbot />
        </div>
      )}
    </AuthContext.Provider>
  );
}

export default App;
