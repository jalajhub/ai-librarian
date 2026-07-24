import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function BorrowRequests() {
  const { user, borrowRequests, updateBorrowRequest } = useContext(AuthContext);

  return (
    <div className="rounded-[2rem] border border-amber-100 bg-white p-6 shadow-sm">
      <h1 className="text-3xl font-semibold text-slate-900">Borrow requests</h1>
      <div className="mt-6 space-y-3">
        {borrowRequests.map((request) => (
          <div key={request.id} className="rounded-2xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-900">{request.bookTitle}</p>
                <p className="text-sm text-slate-500">Requested by {request.requesterName} • Due {request.dueDate}</p>
              </div>
              <div className="flex gap-2">
                {(user?.role === 'Library Admin' || user?.role === 'Book Owner') ? (
                  <>
                    <button onClick={() => updateBorrowRequest(request.id, 'approved')} className="rounded-full bg-emerald-500 px-3 py-2 text-sm font-medium text-white">Approve</button>
                    <button onClick={() => updateBorrowRequest(request.id, 'rejected')} className="rounded-full bg-rose-500 px-3 py-2 text-sm font-medium text-white">Reject</button>
                  </>
                ) : null}
                {user?.role === 'Library Admin' || user?.role === 'Book Owner' ? (
                  <button onClick={() => updateBorrowRequest(request.id, 'returned')} className="rounded-full bg-slate-900 px-3 py-2 text-sm font-medium text-white">Return</button>
                ) : null}
              </div>
            </div>
            <p className="mt-2 text-sm text-slate-500">Status: {request.status}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
