import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function AddBook() {
  const { user, addBook } = useContext(AuthContext);
  const [form, setForm] = useState({ title: '', author: '', category: '', description: '', availabilityStatus: 'available' as 'available' | 'borrowed' | 'requested' | 'unavailable', condition: 'Great', lendingDurationDays: 7, coverImage: '', notes: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;
    if (user.role !== 'Book Owner' && user.role !== 'Library Admin') {
      setSubmitted(false);
      return;
    }
    addBook({
      title: form.title,
      author: form.author,
      category: form.category,
      description: form.description,
      sourceType: 'peer',
      ownerId: user.id,
      ownerName: user.name,
      availabilityStatus: form.availabilityStatus,
      coverImage: form.coverImage || 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=400&q=80',
      condition: form.condition,
      lendingDurationDays: form.lendingDurationDays,
      wishlistCount: 0,
      borrowCount: 0,
      createdAt: '',
      review: 'Freshly shared by a colleague.'
    } as any);
    setSubmitted(true);
  };

  return (
    <div className="rounded-[2rem] border border-amber-100 bg-white p-6 shadow-sm">
      <h1 className="text-3xl font-semibold text-slate-900">Add your book to the office shelf</h1>
      <p className="mt-2 text-sm text-slate-600">A new shared book helps another colleague learn, grow, or take a meaningful break.</p>
      {user && user.role === 'Employee' ? <div className="mt-4 rounded-2xl bg-amber-50 p-3 text-sm text-amber-700">Only book owners and admins can add books to the shared shelf.</div> : null}
      {submitted ? <div className="mt-6 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-700">Thanks for adding your book! You just helped grow the office reading community.</div> : null}
      <form onSubmit={handleSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
        <input required placeholder="Book title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="rounded-2xl border border-slate-200 px-3 py-3" />
        <input required placeholder="Author" value={form.author} onChange={(event) => setForm({ ...form, author: event.target.value })} className="rounded-2xl border border-slate-200 px-3 py-3" />
        <input required placeholder="Category" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="rounded-2xl border border-slate-200 px-3 py-3" />
        <select value={form.availabilityStatus} onChange={(event) => setForm({ ...form, availabilityStatus: event.target.value as any })} className="rounded-2xl border border-slate-200 px-3 py-3">
          <option value="available">Available</option>
          <option value="borrowed">Borrowed</option>
          <option value="requested">Requested</option>
          <option value="unavailable">Unavailable</option>
        </select>
        <textarea required placeholder="Short description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="md:col-span-2 rounded-2xl border border-slate-200 px-3 py-3" rows={4} />
        <input placeholder="Condition" value={form.condition} onChange={(event) => setForm({ ...form, condition: event.target.value })} className="rounded-2xl border border-slate-200 px-3 py-3" />
        <input placeholder="Lending duration days" type="number" value={form.lendingDurationDays} onChange={(event) => setForm({ ...form, lendingDurationDays: Number(event.target.value) })} className="rounded-2xl border border-slate-200 px-3 py-3" />
        <input placeholder="Cover image URL" value={form.coverImage} onChange={(event) => setForm({ ...form, coverImage: event.target.value })} className="md:col-span-2 rounded-2xl border border-slate-200 px-3 py-3" />
        <textarea placeholder="Notes for borrower" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} className="md:col-span-2 rounded-2xl border border-slate-200 px-3 py-3" rows={3} />
        <button type="submit" className="md:col-span-2 rounded-2xl bg-amber-500 px-4 py-3 font-semibold text-white">Share my book</button>
      </form>
    </div>
  );
}
