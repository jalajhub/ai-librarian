import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function AdminDashboard() {
  const { books, borrowRequests, wishlist } = useContext(AuthContext);

  const stats = [
    { label: 'Total books', value: books.length },
    { label: 'Available now', value: books.filter((book) => book.availabilityStatus === 'available').length },
    { label: 'Borrowed', value: books.filter((book) => book.availabilityStatus === 'borrowed').length },
    { label: 'Peer-shared', value: books.filter((book) => book.sourceType === 'peer').length },
    { label: 'Pending requests', value: borrowRequests.filter((request) => request.status === 'pending').length },
    { label: 'Most wanted', value: wishlist.filter((item) => item.type === 'missing').length }
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] border border-amber-100 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-semibold text-slate-900">Admin dashboard</h1>
        <p className="mt-2 text-sm text-slate-600">Stay on top of the office library and peer contribution momentum.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-3xl border border-amber-100 bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">{stat.label}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{stat.value}</p>
          </div>
        ))}
      </div>
      <div className="rounded-[2rem] border border-amber-100 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Most wanted missing books</h2>
        <div className="mt-4 space-y-3">
          {wishlist.filter((item) => item.type === 'missing').sort((a, b) => b.upvotes - a.upvotes).map((item) => (
            <div key={item.id} className="flex items-start justify-between rounded-2xl border border-slate-200 p-4">
              <div>
                <p className="font-semibold text-slate-900">{item.title}</p>
                <p className="text-sm text-slate-500">{item.reason}</p>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-700">{item.upvotes} upvotes</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
