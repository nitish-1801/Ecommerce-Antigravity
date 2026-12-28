import { useCallback, useEffect, useState } from 'react';
import { ArrowDownRight, Search, SlidersHorizontal, X } from 'lucide-react';
import api, { getErrorMessage } from '../services/api.js';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import ProductCard from '../components/ProductCard.jsx';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
];

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { addToCart } = useCart();
  const { showToast } = useToast();

  // Debounce search query so typing feels instant without hammering the API
  useEffect(() => {
    const handle = setTimeout(() => setKeyword(searchInput.trim()), 260);
    return () => clearTimeout(handle);
  }, [searchInput]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { sort };
      if (keyword) params.keyword = keyword;
      if (selectedCategory !== 'all') params.category = selectedCategory;

      const { data } = await api.get('/products', { params });
      setProducts(data.products || []);
      if (Array.isArray(data.categories)) {
        setCategories(data.categories);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load products.'));
    } finally {
      setLoading(false);
    }
  }, [keyword, selectedCategory, sort]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleQuickAdd = (product) => {
    addToCart(product, 1);
    showToast(`Added "${product.title}" to cart`);
  };

  const resetFilters = () => {
    setSearchInput('');
    setKeyword('');
    setSelectedCategory('all');
    setSort('newest');
  };

  const hasFilters = Boolean(keyword) || selectedCategory !== 'all' || sort !== 'newest';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#14532d] px-6 py-12 text-white sm:px-10 lg:px-14 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-emerald-300/15 blur-3xl"
        />

        <div className="relative max-w-2xl">
          <p className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-100">
            Curated Everyday Collection
          </p>
          <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Objects designed to last beyond the season.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
            Explore thoughtfully built audio gear, organic wardrobe staples, stoneware for the
            kitchen, and full-grain carry essentials.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#catalog"
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#14532d] transition hover:bg-emerald-50"
            >
              Browse Catalog
              <ArrowDownRight className="h-4 w-4" />
            </a>
            <a
              href="/api-docs"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-full border border-white/30 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
            >
              Explore Swagger API
            </a>
          </div>
        </div>
      </section>

      {/* Catalog Controls */}
      <section id="catalog" className="mt-10 scroll-mt-20">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                selectedCategory === 'all'
                  ? 'bg-neutral-900 text-white'
                  : 'border border-[#e5e4df] bg-white text-neutral-700 hover:border-neutral-300'
              }`}
            >
              All Products
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-neutral-900 text-white'
                    : 'border border-[#e5e4df] bg-white text-neutral-700 hover:border-neutral-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search & Sort */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="w-full rounded-full border border-[#e5e4df] bg-white py-2 pl-10 pr-8 text-sm outline-none transition focus:border-[#14532d]"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-neutral-400 hover:text-neutral-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="relative inline-flex items-center">
              <SlidersHorizontal className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-neutral-500" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort products"
                className="w-full appearance-none rounded-full border border-[#e5e4df] bg-white py-2 pl-9 pr-8 text-sm font-medium text-neutral-800 outline-none transition focus:border-[#14532d] sm:w-48"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Result Count */}
        <div className="mt-5 flex items-center justify-between text-xs text-neutral-500">
          <span>
            {loading
              ? 'Loading catalog...'
              : `${products.length} product${products.length === 1 ? '' : 's'} shown`}
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-[#14532d] hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Error State */}
        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-sm font-medium text-red-800">{error}</p>
            <button
              type="button"
              onClick={fetchProducts}
              className="mt-3 rounded-full bg-red-800 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-900"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && !error && (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div
                key={n}
                className="overflow-hidden rounded-2xl border border-[#e5e4df] bg-white"
              >
                <div className="aspect-[4/3] animate-pulse bg-neutral-200" />
                <div className="space-y-3 p-4">
                  <div className="h-3 w-20 animate-pulse rounded bg-neutral-200" />
                  <div className="h-4 w-3/4 animate-pulse rounded bg-neutral-200" />
                  <div className="h-3 w-full animate-pulse rounded bg-neutral-100" />
                  <div className="flex items-center justify-between pt-2">
                    <div className="h-5 w-16 animate-pulse rounded bg-neutral-200" />
                    <div className="h-8 w-16 animate-pulse rounded-full bg-neutral-200" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && products.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
            <h2 className="text-lg font-bold text-neutral-900">No matching products found</h2>
            <p className="mt-1 text-sm text-neutral-500">
              Try adjusting your search keywords or selecting a different category.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-full bg-neutral-900 px-5 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
            >
              Show all products
            </button>
          </div>
        )}

        {/* Product Grid */}
        {!loading && !error && products.length > 0 && (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} onQuickAdd={handleQuickAdd} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
