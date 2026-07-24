import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function Profile() {
  const { user, borrowRequests } = useContext(AuthContext);

  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="rounded-[2rem] border border-amber-100 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-500 text-xl font-semibold text-white">{user?.avatar}</div>
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">{user?.name}</h1>
            <p className="text-sm text-slate-500">{user?.department} • {user?.role}</p>
          </div>
        </div>
        <div className="mt-6 space-y-3 text-sm text-slate-600">
          <p>Email: {user?.email}</p>
          <p>Joined: {user?.joinedDate}</p>
        </div>
      </div>
      <div className="rounded-[2rem] border border-amber-100 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Your current reading activity</h2>
        <div className="mt-4 space-y-3">
          {borrowRequests.filter((request) => request.requesterName === user?.name).map((request) => (
            <div key={request.id} className="rounded-2xl border border-slate-200 p-4 text-sm text-slate-600">
              <p className="font-semibold text-slate-900">{request.bookTitle}</p>
              <p>Status: {request.status} • Due {request.dueDate}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
