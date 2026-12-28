import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency } from '../utils/format.js';

export default function CartPage() {
  const { items, itemCount, subtotal, updateQty, removeFromCart, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-200/70 text-neutral-500">
          <ShoppingBag className="h-6 w-6" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-neutral-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Explore the catalog and add a few essentials to get started.
        </p>
        <Link
          to="/"
          className="mt-6 rounded-full bg-[#14532d] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#114424]"
        >
          Browse Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900">Shopping Cart</h1>
          <p className="mt-1 text-sm text-neutral-500">
            {itemCount} item{itemCount === 1 ? '' : 's'} ready for checkout
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-semibold text-neutral-500 transition hover:text-red-700"
        >
          Clear cart
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Line Items */}
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <div
              key={item.product}
              className="flex flex-col gap-4 rounded-2xl border border-[#e5e4df] bg-white p-4 sm:flex-row sm:items-center"
            >
              <Link
                to={`/product/${item.product}`}
                className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-neutral-100"
              >
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
              </Link>

              <div className="flex flex-1 flex-col gap-1">
                <Link
                  to={`/product/${item.product}`}
                  className="text-base font-semibold text-neutral-900 hover:text-[#14532d]"
                >
                  {item.name}
                </Link>
                {item.category && <span className="text-xs text-neutral-500">{item.category}</span>}
                <span className="mt-1 text-sm font-semibold text-neutral-900">
                  {formatCurrency(item.price)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex items-center rounded-full border border-[#e5e4df] bg-[#f8f7f4] p-0.5">
                  <button
                    type="button"
                    disabled={item.qty <= 1}
                    onClick={() => updateQty(item.product, item.qty - 1)}
                    aria-label={`Decrease quantity for ${item.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-700 hover:bg-white disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">{item.qty}</span>
                  <button
                    type="button"
                    disabled={item.qty >= item.countInStock}
                    onClick={() => updateQty(item.product, item.qty + 1)}
                    aria-label={`Increase quantity for ${item.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-700 hover:bg-white disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <span className="w-20 text-right text-sm font-bold text-neutral-900">
                  {formatCurrency(item.price * item.qty)}
                </span>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.product)}
                  aria-label={`Remove ${item.name}`}
                  className="rounded-full p-2 text-neutral-400 transition hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Card */}
        <aside className="h-fit rounded-2xl border border-[#e5e4df] bg-white p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-neutral-900">Order Summary</h2>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between text-neutral-600">
              <dt>Subtotal ({itemCount} items)</dt>
              <dd className="font-medium text-neutral-900">{formatCurrency(subtotal)}</dd>
            </div>
            <div className="flex items-center justify-between text-neutral-600">
              <dt>Shipping</dt>
              <dd className="font-medium text-emerald-700">Free</dd>
            </div>
            <div className="flex items-center justify-between border-t border-[#e5e4df] pt-3 text-base font-bold text-neutral-900">
              <dt>Estimated Total</dt>
              <dd>{formatCurrency(subtotal)}</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={handleCheckout}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#14532d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#114424]"
          >
            {isAuthenticated ? 'Proceed to Checkout' : 'Sign in to Checkout'}
            <ArrowRight className="h-4 w-4" />
          </button>

          <Link
            to="/"
            className="mt-3 block text-center text-xs font-medium text-neutral-500 transition hover:text-neutral-900"
          >
            Continue Shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
