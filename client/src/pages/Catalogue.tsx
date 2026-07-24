import { useContext, useMemo, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import SearchBar from '../components/SearchBar';
import FilterPanel from '../components/FilterPanel';
import BookCard from '../components/BookCard';

export default function Catalogue() {
  const { books, createBorrowRequest, user } = useContext(AuthContext);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sourceType, setSourceType] = useState('');
  const [availability, setAvailability] = useState('');
  const [message, setMessage] = useState('');

  const filteredBooks = useMemo(() => books.filter((book) => {
    const searchValue = search.toLowerCase();
    const matchesSearch = !searchValue || [book.title, book.author, book.category, book.ownerName].some((field) => field?.toLowerCase().includes(searchValue));
    const matchesCategory = !category || book.category === category;
    const matchesSource = !sourceType || book.sourceType === sourceType;
    const matchesAvailability = !availability || book.availabilityStatus === availability;
    return matchesSearch && matchesCategory && matchesSource && matchesAvailability;
  }), [books, search, category, sourceType, availability]);

  const handleRequest = (book: typeof books[number]) => {
    if (!user) return;
    createBorrowRequest({
      bookId: book.id,
      bookTitle: book.title,
      requesterId: user.id,
      requesterName: user.name,
      ownerId: book.ownerId,
      ownerName: book.ownerName,
      requestDate: new Date().toISOString().slice(0, 10),
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      notes: 'Requested from the shared shelf.'
    });
    setMessage(`Request sent for ${book.title}.`);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-amber-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-600">Combined catalogue</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">Browse the office library and peer shares side by side.</h1>
          </div>
          <SearchBar value={search} onChange={setSearch} />
        </div>
      </section>
      <FilterPanel category={category} sourceType={sourceType} availability={availability} onCategoryChange={setCategory} onSourceTypeChange={setSourceType} onAvailabilityChange={setAvailability} />
      {message ? <div className="rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</div> : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredBooks.map((book) => <BookCard key={book.id} book={book} onRequest={handleRequest} />)}
      </div>
    </div>
  );
}
