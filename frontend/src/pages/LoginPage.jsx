import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getErrorMessage } from '../services/api.js';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      showToast(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-[#e5e4df] bg-white p-7 shadow-sm sm:p-9">
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900">Sign in</h1>
        <p className="mt-1.5 text-sm text-neutral-500">
          Access your orders, faster checkout, or store administration.
        </p>

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-600">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#e5e4df] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#14532d]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-600">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#e5e4df] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#14532d]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#14532d] py-3 text-sm font-semibold text-white transition hover:bg-[#114424] disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        {/* Seeded demo account shortcuts */}
        <div className="mt-6 rounded-2xl border border-[#e5e4df] bg-[#f8f7f4] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
            Quick Fill (Seeded Demo Accounts)
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('customer@store.example', 'Customer@12345')}
              className="rounded-lg border border-[#e5e4df] bg-white px-3 py-1.5 text-xs font-semibold text-neutral-800 transition hover:border-neutral-300"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@store.example', 'Admin@12345')}
              className="rounded-lg border border-[#e5e4df] bg-white px-3 py-1.5 text-xs font-semibold text-[#14532d] transition hover:border-emerald-300"
            >
              Admin
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-neutral-600">
          New here?{' '}
          <Link to="/register" className="font-semibold text-[#14532d] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
