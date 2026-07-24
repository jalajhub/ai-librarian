import { useContext, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import SearchBar from '../components/SearchBar';
import BookCard from '../components/BookCard';

export default function Dashboard() {
  const { user, books, borrowRequests, wishlist } = useContext(AuthContext);
  const [search, setSearch] = useState('');

  const featuredBooks = useMemo(() => books.filter((book) => book.wishlistCount > 8).slice(0, 3), [books]);
  const availableNow = useMemo(() => books.filter((book) => book.availabilityStatus === 'available').slice(0, 4), [books]);
  const peerBooks = useMemo(() => books.filter((book) => book.sourceType === 'peer').slice(0, 3), [books]);
  const trendingWishlist = useMemo(() => wishlist.sort((a, b) => b.upvotes - a.upvotes).slice(0, 4), [wishlist]);

  const filteredBooks = useMemo(() => books.filter((book) => {
    const value = search.toLowerCase();
    return !value || [book.title, book.author, book.category, book.ownerName].some((field) => field?.toLowerCase().includes(value));
  }), [books, search]);

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-amber-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-600">Welcome back, {user?.name?.split(' ')[0]}</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">Your office shelf is feeling a little fuller today.</h1>
            <p className="mt-3 max-w-2xl text-sm text-slate-600">Browse the official library, discover shared books from colleagues, and keep the community reading alive.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/add-book" className="rounded-full bg-amber-500 px-4 py-2 font-medium text-white">Add My Book</Link>
            <Link to="/catalogue" className="rounded-full border border-slate-200 px-4 py-2 font-medium text-slate-700">Request a Book</Link>
          </div>
        </div>
        <div className="mt-6">
          <SearchBar value={search} onChange={setSearch} />
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          { label: 'Books available now', value: `${availableNow.length}` },
          { label: 'Pending requests', value: `${borrowRequests.filter((request) => request.status === 'pending').length}` },
          { label: 'Wishlist ideas', value: `${wishlist.length}` }
        ].map((stat) => (
          <div key={stat.label} className="rounded-3xl border border-amber-100 bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">{stat.label}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{stat.value}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-900">Featured books</h2>
            <Link to="/catalogue" className="text-sm font-medium text-amber-600">Explore more</Link>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {featuredBooks.map((book) => <BookCard key={book.id} book={book} />)}
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-[2rem] border border-amber-100 bg-amber-50 p-5 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-700">Community note</p>
            <p className="mt-3 text-sm text-slate-700">Every shared book helps another colleague learn, grow, or take a meaningful break.</p>
          </div>
          <div className="rounded-[2rem] border border-amber-100 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-slate-900">Most wanted</h3>
            <ul className="mt-3 space-y-3">
              {trendingWishlist.map((item) => <li key={item.id} className="rounded-2xl bg-slate-50 p-3 text-sm text-slate-600">{item.title} • {item.upvotes} upvotes</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">Books available now</h2>
          <Link to="/catalogue" className="text-sm font-medium text-amber-600">View catalogue</Link>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {availableNow.map((book) => <BookCard key={book.id} book={book} />)}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Shared by your colleagues</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {peerBooks.map((book) => <BookCard key={book.id} book={book} />)}
          </div>
        </div>
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Readers are interested in</h2>
          <div className="mt-4 space-y-3">
            {filteredBooks.slice(0, 4).map((book) => <div key={book.id} className="rounded-2xl border border-slate-200 bg-white p-3 text-sm text-slate-600">{book.title} by {book.author}</div>)}
          </div>
        </div>
      </section>
    </div>
  );
}
