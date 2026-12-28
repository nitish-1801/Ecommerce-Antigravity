import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const EMPTY_FORM = {
  title: '',
  description: '',
  price: '',
  category: 'Electronics',
  imageUrl: '',
  countInStock: '',
  rating: '4.5',
  numReviews: '0',
};

const CATEGORIES = ['Electronics', 'Apparel', 'Home & Living', 'Accessories'];

export default function ProductFormModal({ isOpen, onClose, onSubmit, initialProduct, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setError('');
      if (initialProduct) {
        setForm({
          title: initialProduct.title || '',
          description: initialProduct.description || '',
          price: String(initialProduct.price ?? ''),
          category: initialProduct.category || 'Electronics',
          imageUrl: initialProduct.imageUrl || '',
          countInStock: String(initialProduct.countInStock ?? ''),
          rating: String(initialProduct.rating ?? '0'),
          numReviews: String(initialProduct.numReviews ?? '0'),
        });
      } else {
        setForm(EMPTY_FORM);
      }
    }
  }, [isOpen, initialProduct]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim() || !form.imageUrl.trim()) {
      setError('Please complete all required fields.');
      return;
    }
    const price = Number(form.price);
    const countInStock = Number(form.countInStock);
    if (Number.isNaN(price) || price < 0) {
      setError('Price must be a valid non-negative number.');
      return;
    }
    if (!Number.isInteger(countInStock) || countInStock < 0) {
      setError('Stock count must be a non-negative integer.');
      return;
    }

    setError('');
    onSubmit({
      title: form.title.trim(),
      description: form.description.trim(),
      price,
      category: form.category.trim(),
      imageUrl: form.imageUrl.trim(),
      countInStock,
      rating: Number(form.rating) || 0,
      numReviews: Number(form.numReviews) || 0,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#e5e4df] bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-[#e5e4df] pb-4">
          <h2 id="product-modal-title" className="text-lg font-bold text-neutral-900">
            {initialProduct ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-1.5 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-600">
              Title *
            </label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Studio Wireless Headphones"
              className="w-full rounded-xl border border-[#e5e4df] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#14532d]"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-600">
              Description *
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              placeholder="Concise product description..."
              className="w-full rounded-xl border border-[#e5e4df] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#14532d]"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-600">
                Price (USD) *
              </label>
              <input
                name="price"
                type="number"
                step="0.01"
                min="0"
                value={form.price}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#e5e4df] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#14532d]"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-600">
                Stock Count *
              </label>
              <input
                name="countInStock"
                type="number"
                min="0"
                step="1"
                value={form.countInStock}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#e5e4df] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#14532d]"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-600">
                Category *
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#e5e4df] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#14532d]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-600">
                Rating (0–5)
              </label>
              <input
                name="rating"
                type="number"
                step="0.1"
                min="0"
                max="5"
                value={form.rating}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#e5e4df] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#14532d]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-600">
              Image URL *
            </label>
            <input
              name="imageUrl"
              type="url"
              value={form.imageUrl}
              onChange={handleChange}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-xl border border-[#e5e4df] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#14532d]"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#e5e4df] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#e5e4df] px-5 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-[#14532d] px-6 py-2 text-sm font-semibold text-white transition hover:bg-[#114424] disabled:opacity-60"
            >
              {submitting ? 'Saving...' : initialProduct ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
