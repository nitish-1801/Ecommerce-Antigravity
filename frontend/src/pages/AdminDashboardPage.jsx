import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Layers, Package, Pencil, Plus, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency } from '../utils/format.js';
import ProductFormModal from '../components/ProductFormModal.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

export default function AdminDashboardPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const { showToast } = useToast();

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/products', { params: { sort: 'newest' } });
      setProducts(data.products || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load products.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const stats = useMemo(() => {
    const lowStock = products.filter((p) => p.countInStock <= 5).length;
    const categoryCount = new Set(products.map((p) => p.category)).size;
    return { total: products.length, lowStock, categoryCount };
  }, [products]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, payload);
        showToast(`Updated "${payload.title}"`);
      } else {
        await api.post('/products', payload);
        showToast(`Created "${payload.title}"`);
      }
      setModalOpen(false);
      await fetchProducts();
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not save product.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(`Delete "${product.title}"? This action cannot be undone.`);
    if (!confirmed) return;

    setDeletingId(product._id);
    try {
      await api.delete(`/products/${product._id}`);
      setProducts((prev) => prev.filter((item) => item._id !== product._id));
      showToast(`Deleted "${product.title}"`, 'info');
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not delete product.'), 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Create, update, and remove catalog products stored in MongoDB.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#14532d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#114424]"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* KPI Strip */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-2xl border border-[#e5e4df] bg-white p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#14532d]">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-neutral-500">Total Products</p>
            <p className="text-2xl font-extrabold text-neutral-900">{stats.total}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[#e5e4df] bg-white p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-neutral-500">Active Categories</p>
            <p className="text-2xl font-extrabold text-neutral-900">{stats.categoryCount}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[#e5e4df] bg-white p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-neutral-500">Low / Out of Stock</p>
            <p className="text-2xl font-extrabold text-neutral-900">{stats.lowStock}</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Products Table */}
      <div className="mt-8 overflow-hidden rounded-2xl border border-[#e5e4df] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-[#e5e4df] bg-[#f8f7f4] text-xs font-semibold uppercase tracking-wide text-neutral-500">
              <tr>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Stock</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e4df]">
              {loading && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-neutral-500">
                    Loading inventory...
                  </td>
                </tr>
              )}
              {!loading && products.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-neutral-500">
                    No products found. Click &ldquo;Add Product&rdquo; to create your first listing.
                  </td>
                </tr>
              )}
              {!loading &&
                products.map((product) => (
                  <tr key={product._id} className="transition hover:bg-neutral-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.imageUrl}
                          alt={product.title}
                          className="h-11 w-11 shrink-0 rounded-lg bg-neutral-100 object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-neutral-900">{product.title}</p>
                          <p className="font-mono text-[11px] text-neutral-400">
                            {product._id.slice(-8)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge variant="neutral">{product.category}</StatusBadge>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-neutral-900">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge
                        variant={
                          product.countInStock <= 0
                            ? 'danger'
                            : product.countInStock <= 5
                              ? 'warning'
                              : 'success'
                        }
                      >
                        {product.countInStock} units
                      </StatusBadge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          aria-label={`Edit ${product.title}`}
                          className="inline-flex items-center gap-1 rounded-full border border-[#e5e4df] px-3 py-1.5 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-100"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === product._id}
                          onClick={() => handleDelete(product)}
                          aria-label={`Delete ${product.title}`}
                          className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      <ProductFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        initialProduct={editingProduct}
        submitting={saving}
      />
    </div>
  );
}
