import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, ShoppingBag, User, ShieldCheck, LogOut, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    showToast('You have been signed out.', 'info');
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-[#14532d]' : 'text-neutral-600 hover:text-neutral-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#e5e4df] bg-[#f8f7f4]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-neutral-900"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#14532d] text-xs font-bold text-white">
            AG
          </span>
          <span>Atelier Goods</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Catalog
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/profile" className={navLinkClass}>
              Orders
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4" />
                Admin
              </span>
            </NavLink>
          )}
          <a
            href="/api-docs"
            target="_blank"
            rel="noreferrer"
            className="text-sm font-medium text-neutral-500 transition-colors hover:text-neutral-900"
          >
            API Docs
          </a>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/cart"
            aria-label={`Shopping cart with ${itemCount} items`}
            className="relative inline-flex items-center gap-1.5 rounded-full border border-[#e5e4df] bg-white px-3.5 py-2 text-sm font-medium text-neutral-900 transition hover:border-neutral-300"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span
              data-testid="cart-badge"
              className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#14532d] px-1.5 text-[11px] font-semibold text-white"
            >
              {itemCount}
            </span>
          </Link>

          <div className="hidden items-center gap-2 md:flex">
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e5e4df] bg-white px-3.5 py-2 text-sm font-medium text-neutral-800 transition hover:border-neutral-300"
                >
                  <User className="h-4 w-4 text-neutral-500" />
                  <span className="max-w-[110px] truncate">{user.name.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign out"
                  aria-label="Sign out"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e5e4df] bg-white text-neutral-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full px-3.5 py-2 text-sm font-medium text-neutral-700 transition hover:text-neutral-900"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800"
                >
                  Create account
                </Link>
              </>
            )}
          </div>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e5e4df] bg-white text-neutral-800 md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#e5e4df] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-2 py-1.5 text-sm font-medium text-neutral-800 hover:bg-neutral-100"
            >
              Catalog
            </Link>
            <Link
              to="/cart"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-2 py-1.5 text-sm font-medium text-neutral-800 hover:bg-neutral-100"
            >
              Cart ({itemCount})
            </Link>
            {isAuthenticated && (
              <Link
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-2 py-1.5 text-sm font-medium text-neutral-800 hover:bg-neutral-100"
              >
                My Orders & Profile
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-[#14532d] hover:bg-emerald-50"
              >
                <ShieldCheck className="h-4 w-4" />
                Admin Dashboard
              </Link>
            )}
            <a
              href="/api-docs"
              target="_blank"
              rel="noreferrer"
              className="rounded-lg px-2 py-1.5 text-sm font-medium text-neutral-500 hover:bg-neutral-100"
            >
              Swagger API Docs
            </a>

            <div className="mt-2 border-t border-[#e5e4df] pt-3">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out ({user.name.split(' ')[0]})
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg border border-[#e5e4df] py-2 text-center text-sm font-medium text-neutral-800"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg bg-neutral-900 py-2 text-center text-sm font-medium text-white"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
