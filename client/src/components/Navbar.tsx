import { Link, NavLink } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const navItems = [
  { to: '/', label: 'Dashboard' },
  { to: '/catalogue', label: 'Catalogue' },
  { to: '/borrow-requests', label: 'Requests' },
  { to: '/wishlist', label: 'Wishlist' },
  { to: '/admin', label: 'Admin', adminOnly: true }
];

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);

  return (
    <header className="border-b border-amber-100 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500 text-lg font-semibold text-white shadow-sm">OB</div>
          <div>
            <p className="text-lg font-semibold text-slate-900">Office Library & Book Tracker</p>
            <p className="text-sm text-slate-500">One office. One shared shelf.</p>
          </div>
        </Link>
        <nav className="hidden gap-4 md:flex">
          {navItems.filter((item) => !item.adminOnly || user?.role === 'Library Admin').map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `rounded-full px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-amber-100 text-amber-700' : 'text-slate-600 hover:bg-slate-100'}`}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link to="/profile" className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-600">{user?.name}</Link>
          <button onClick={logout} className="rounded-full bg-slate-900 px-3 py-2 text-sm font-medium text-white">Logout</button>
        </div>
      </div>
    </header>
  );
}
