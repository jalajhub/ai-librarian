import { useContext, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import type { Book } from '../types';

export default function BookDetails() {
  const { id } = useParams();
  const { books, createBorrowRequest, user } = useContext(AuthContext);
  const [book, setBook] = useState<Book | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const found = books.find((entry) => entry.id === id) ?? null;
    setBook(found);
  }, [books, id]);

  const summary = useMemo(() => book ? `${book.category} • ${book.sourceType === 'library' ? 'Office library' : 'Peer shared'}` : '', [book]);

  const handleRequest = () => {
    if (!book || !user) return;
    createBorrowRequest({
      bookId: book.id,
      bookTitle: book.title,
      requesterId: user.id,
      requesterName: user.name,
      ownerId: book.ownerId,
      ownerName: book.ownerName,
      requestDate: new Date().toISOString().slice(0, 10),
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      notes: 'Requested from the details page.'
    });
    setMessage(`Your request for ${book.title} is on its way.`);
  };

  if (!book) return <div className="rounded-[2rem] bg-white p-8 text-slate-500">Loading book details…</div>;

  return (
    <div className="rounded-[2rem] border border-amber-100 bg-white p-6 shadow-sm">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[2rem] bg-gradient-to-br from-amber-100 to-slate-100 p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-700">{book.sourceType === 'library' ? 'Office Library' : 'Shared by Colleague'}</p>
          <h1 className="mt-3 text-3xl font-semibold text-slate-900">{book.title}</h1>
          <p className="mt-2 text-slate-600">{book.author}</p>
          <p className="mt-4 text-sm text-slate-600">{book.description}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="rounded-full bg-white px-3 py-1 text-sm text-slate-600">{book.category}</span>
            <span className="rounded-full bg-white px-3 py-1 text-sm text-slate-600">⭐ {book.rating ?? 4.6}</span>
            <span className="rounded-full bg-white px-3 py-1 text-sm text-slate-600">♡ {book.wishlistCount}</span>
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-[2rem] border border-slate-200 p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">Availability</p>
            <p className="mt-2 text-xl font-semibold text-slate-900">{book.availabilityStatus}</p>
            <p className="mt-2 text-sm text-slate-600">{summary}</p>
          </div>
          <div className="rounded-[2rem] border border-slate-200 p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">Owner</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">{book.ownerName ?? 'Office Library'}</p>
            <p className="mt-2 text-sm text-slate-600">Shared with warmth and care for the whole office.</p>
          </div>
          <button onClick={handleRequest} className="w-full rounded-2xl bg-amber-500 px-4 py-3 font-semibold text-white">Request this book</button>
          {message ? <p className="rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p> : null}
        </div>
      </div>
    </div>
  );
}
