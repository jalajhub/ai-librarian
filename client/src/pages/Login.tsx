import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function Login() {
  const { login, signup } = useContext(AuthContext);
  const [message, setMessage] = useState('');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', department: '', role: 'Employee' as 'Employee' | 'Book Owner' | 'Library Admin' });

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    const success = await login(form.email, form.password);
    setMessage(success ? 'Welcome back to the shared shelf.' : 'We could not sign you in. Check your credentials or create an account.');
    setIsSubmitting(false);
  };

  const handleSignup = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    const success = await signup({ ...form, role: form.role });
    setMessage(success ? 'Account created. Welcome to the shared shelf.' : 'Signup failed. Please try again.');
    setIsSubmitting(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_#fff7ed,_#f8fafc)] px-4">
      <div className="w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-2xl lg:grid lg:grid-cols-[1.1fr_0.9fr]">
        <div className="bg-gradient-to-br from-amber-500 to-orange-500 p-8 text-white">
          <p className="text-sm font-semibold uppercase tracking-[0.3em]">Office Library & Book Tracker</p>
          <h1 className="mt-4 text-4xl font-semibold">One office. One shared shelf.</h1>
          <p className="mt-4 max-w-md text-sm text-amber-50">Discover the office library, peer book shares, and community wishes in one warm, welcoming space.</p>
        </div>
        <div className="p-8">
          <div className="mt-2 flex gap-2">
            <button type="button" onClick={() => setMode('login')} className={`rounded-full px-3 py-2 text-sm font-medium ${mode === 'login' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}>Login</button>
            <button type="button" onClick={() => setMode('signup')} className={`rounded-full px-3 py-2 text-sm font-medium ${mode === 'signup' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}>Sign up</button>
          </div>
          {mode === 'login' ? (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <input required type="email" placeholder="Email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-3" />
              <input required type="password" placeholder="Password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-3" />
              <button type="submit" disabled={isSubmitting} className="w-full rounded-2xl bg-slate-900 px-4 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70">{isSubmitting ? 'Signing in...' : 'Enter the library'}</button>
            </form>
          ) : (
            <form onSubmit={handleSignup} className="mt-6 space-y-3">
              <input required placeholder="Full name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-3" />
              <input required type="email" placeholder="Email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-3" />
              <input required type="password" placeholder="Password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-3" />
              <input required placeholder="Department" value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-3" />
              <select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value as 'Employee' | 'Book Owner' | 'Library Admin' })} className="w-full rounded-2xl border border-slate-200 px-3 py-3">
                <option value="Employee">Employee</option>
                <option value="Book Owner">Book Owner</option>
                <option value="Library Admin">Library Admin</option>
              </select>
              <button type="submit" disabled={isSubmitting} className="w-full rounded-2xl bg-amber-500 px-4 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70">{isSubmitting ? 'Creating account...' : 'Create account'}</button>
            </form>
          )}
          {message ? <p className="mt-4 rounded-2xl bg-amber-50 px-3 py-2 text-sm text-amber-700">{message}</p> : null}
        </div>
      </div>
    </div>
  );
}
