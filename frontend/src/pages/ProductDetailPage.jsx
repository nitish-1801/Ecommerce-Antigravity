import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import api, { getErrorMessage } from '../services/api.js';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency } from '../utils/format.js';
import RatingStars from '../components/RatingStars.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { addToCart } = useCart();
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    const loadProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/products/${id}`);
        if (active) {
          setProduct(data);
          setQty(1);
        }
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Product not found.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProduct();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-3xl bg-neutral-200" />
          <div className="space-y-4 py-6">
            <div className="h-5 w-24 animate-pulse rounded-full bg-neutral-200" />
            <div className="h-9 w-3/4 animate-pulse rounded bg-neutral-200" />
            <div className="h-6 w-28 animate-pulse rounded bg-neutral-200" />
            <div className="h-24 w-full animate-pulse rounded bg-neutral-100" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-neutral-900">Product unavailable</h1>
        <p className="mt-2 text-sm text-neutral-600">{error}</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to Catalog
        </Link>
      </div>
    );
  }

  const outOfStock = product.countInStock <= 0;

  const handleAddToCart = () => {
    addToCart(product, qty);
    showToast(`Added ${qty} × "${product.title}" to cart`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 transition hover:text-neutral-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Catalog
      </Link>

      <div className="mt-6 grid gap-10 md:grid-cols-2 lg:gap-14">
        <div className="overflow-hidden rounded-3xl border border-[#e5e4df] bg-white">
          <img
            src={product.imageUrl}
            alt={product.title}
            className="aspect-square w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge variant="neutral">{product.category}</StatusBadge>
            <StatusBadge
              variant={
                outOfStock ? 'danger' : product.countInStock <= 5 ? 'warning' : 'success'
              }
            >
              {outOfStock
                ? 'Out of stock'
                : product.countInStock <= 5
                  ? `Low stock (${product.countInStock} left)`
                  : `In stock (${product.countInStock})`}
            </StatusBadge>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">
            {product.title}
          </h1>

          <div className="mt-3">
            <RatingStars rating={product.rating} numReviews={product.numReviews} size="md" />
          </div>

          <p className="mt-6 text-3xl font-bold text-neutral-900">
            {formatCurrency(product.price)}
          </p>

          <p className="mt-5 text-sm leading-relaxed text-neutral-600 sm:text-base">
            {product.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            {/* Quantity Selector */}
            <div className="inline-flex items-center rounded-full border border-[#e5e4df] bg-white p-1">
              <button
                type="button"
                disabled={outOfStock || qty <= 1}
                onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                aria-label="Decrease quantity"
                className="flex h-9 w-9 items-center justify-center rounded-full text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-semibold">{qty}</span>
              <button
                type="button"
                disabled={outOfStock || qty >= product.countInStock}
                onClick={() => setQty((prev) => Math.min(product.countInStock, prev + 1))}
                aria-label="Increase quantity"
                className="flex h-9 w-9 items-center justify-center rounded-full text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAddToCart}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#14532d] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#114424] disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500"
            >
              <ShoppingBag className="h-4 w-4" />
              {outOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>

          <div className="mt-8 grid gap-3 border-t border-[#e5e4df] pt-6 text-xs text-neutral-600 sm:grid-cols-2">
            <div className="flex items-center gap-2.5">
              <Truck className="h-4 w-4 text-[#14532d]" />
              <span>Free standard shipping on all orders</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-[#14532d]" />
              <span>30-day hassle-free returns</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
