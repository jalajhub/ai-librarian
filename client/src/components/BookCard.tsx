import { Link } from 'react-router-dom';
import type { Book } from '../types';

interface BookCardProps {
  book: Book;
  onRequest?: (book: Book) => void;
}

const statusStyles: Record<Book['availabilityStatus'], string> = {
  available: 'bg-emerald-100 text-emerald-700',
  borrowed: 'bg-amber-100 text-amber-700',
  requested: 'bg-sky-100 text-sky-700',
  unavailable: 'bg-rose-100 text-rose-700'
};

export default function BookCard({ book, onRequest }: BookCardProps) {
  return (
    <div className="flex h-full flex-col rounded-3xl border border-amber-100 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">{book.sourceType === 'library' ? 'Office Library' : 'Shared by Colleague'}</p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900">{book.title}</h3>
          <p className="text-sm text-slate-500">{book.author}</p>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[book.availabilityStatus]}`}>{book.availabilityStatus}</span>
      </div>
      <p className="mt-3 line-clamp-3 text-sm text-slate-600">{book.description}</p>
      <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500">
        <span className="rounded-full bg-slate-100 px-2.5 py-1">{book.category}</span>
        {book.ownerName ? <span className="rounded-full bg-amber-100 px-2.5 py-1">Owner: {book.ownerName}</span> : null}
      </div>
      <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
        <span>⭐ {book.rating ?? 4.5}</span>
        <span>♡ {book.wishlistCount}</span>
      </div>
      <div className="mt-5 flex gap-2">
        <Link to={`/books/${book.id}`} className="flex-1 rounded-full border border-slate-200 px-3 py-2 text-center text-sm font-medium text-slate-700">View</Link>
        <button onClick={() => onRequest?.(book)} className="flex-1 rounded-full bg-amber-500 px-3 py-2 text-sm font-medium text-white">Request</button>
      </div>
    </div>
  );
}
