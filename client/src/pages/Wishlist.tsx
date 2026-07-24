import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function Wishlist() {
  const { wishlist, addWishlist, upvoteWishlist } = useContext(AuthContext);
  const [form, setForm] = useState({ title: '', author: '', reason: '', type: 'missing' as 'existing' | 'missing' });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    addWishlist({
      userId: 'u3',
      bookId: undefined,
      title: form.title,
      author: form.author,
      type: form.type,
      reason: form.reason
    });
    setForm({ title: '', author: '', reason: '', type: 'missing' });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <div className="rounded-[2rem] border border-amber-100 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-semibold text-slate-900">Wishlist & missing-book requests</h1>
        <p className="mt-2 text-sm text-slate-600">Upvote books you want added to the collection.</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-3">
          <input required placeholder="Title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-3" />
          <input required placeholder="Author" value={form.author} onChange={(event) => setForm({ ...form, author: event.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-3" />
          <textarea required placeholder="Why this book matters" value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-3" rows={3} />
          <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value as 'existing' | 'missing' })} className="w-full rounded-2xl border border-slate-200 px-3 py-3">
            <option value="missing">Missing book request</option>
            <option value="existing">Existing book wishlist</option>
          </select>
          <button type="submit" className="w-full rounded-2xl bg-amber-500 px-4 py-3 font-semibold text-white">Save wishlist idea</button>
        </form>
      </div>
      <div className="rounded-[2rem] border border-amber-100 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold text-slate-900">Most wanted books</h2>
        <div className="mt-6 space-y-3">
          {wishlist.sort((a, b) => b.upvotes - a.upvotes).map((item) => (
            <div key={item.id} className="flex items-start justify-between rounded-2xl border border-slate-200 p-4">
              <div>
                <p className="font-semibold text-slate-900">{item.title}</p>
                <p className="text-sm text-slate-500">{item.author} • {item.reason}</p>
              </div>
              <button onClick={() => upvoteWishlist(item.id)} className="rounded-full bg-amber-100 px-3 py-2 text-sm font-medium text-amber-700">▲ {item.upvotes}</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
