import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { formatCurrency } from '../utils/format.js';
import RatingStars from './RatingStars.jsx';

export default function ProductCard({ product, onQuickAdd }) {
  const outOfStock = product.countInStock <= 0;
  const lowStock = product.countInStock > 0 && product.countInStock <= 5;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#e5e4df] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-md">
      <Link to={`/product/${product._id}`} className="relative block aspect-[4/3] overflow-hidden bg-neutral-100">
        <img
          src={product.imageUrl}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-neutral-700 backdrop-blur-sm">
          {product.category}
        </span>
        {outOfStock && (
          <span className="absolute right-3 top-3 rounded-full bg-neutral-900/90 px-2.5 py-1 text-[11px] font-semibold text-white">
            Sold out
          </span>
        )}
        {lowStock && (
          <span className="absolute right-3 top-3 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-900">
            Only {product.countInStock} left
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <RatingStars rating={product.rating} numReviews={product.numReviews} />

        <Link to={`/product/${product._id}`} className="mt-2">
          <h3 className="line-clamp-1 text-base font-semibold text-neutral-900 transition-colors group-hover:text-[#14532d]">
            {product.title}
          </h3>
        </Link>

        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-500">
          {product.description}
        </p>

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-lg font-bold text-neutral-900">
            {formatCurrency(product.price)}
          </span>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onQuickAdd(product)}
            className="inline-flex items-center gap-1 rounded-full bg-[#14532d] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#114424] disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
