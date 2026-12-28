import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#e5e4df] bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <p
            className="text-base font-bold tracking-tight text-neutral-900"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Atelier Goods
          </p>
          <p className="mt-1 text-sm text-neutral-500">
            Production-ready MERN e-commerce storefront engineered for AWS EC2.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm text-neutral-600">
          <Link to="/" className="transition hover:text-neutral-900">
            Catalog
          </Link>
          <Link to="/cart" className="transition hover:text-neutral-900">
            Cart
          </Link>
          <Link to="/profile" className="transition hover:text-neutral-900">
            Orders
          </Link>
          <a
            href="/api-docs"
            target="_blank"
            rel="noreferrer"
            className="transition hover:text-[#14532d]"
          >
            Swagger API Docs
          </a>
          <a
            href="/api/health"
            target="_blank"
            rel="noreferrer"
            className="transition hover:text-[#14532d]"
          >
            Health Check
          </a>
        </div>
      </div>
    </footer>
  );
}
