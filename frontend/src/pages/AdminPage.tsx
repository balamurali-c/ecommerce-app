import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import type {
  Order,
  OrderStatus,
  Product,
  ProductCountry,
  UserProfile,
  UserRole,
  UserStatus,
} from '../types';

type AdminTab = 'products' | 'users' | 'orders';

const ORDER_STATUSES: OrderStatus[] = [
  'created',
  'preparing',
  'ready_for_dispatch',
  'dispatched',
  'delivered',
  'undelivered',
  'returned',
  'refunded',
  'cancelled',
];

const emptyProductForm = {
  name: '',
  description: '',
  images: ['', '', ''],
  price: '',
  category: '',
  tags: '',
  country: 'Global' as ProductCountry,
  related_product_ids: '',
  variants: [{ sku: '', color: '', size: '', price: '', stock: '0' }],
};

export function AdminPage() {
  const [tab, setTab] = useState<AdminTab>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [productForm, setProductForm] = useState(emptyProductForm);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadAll = () => {
    api.products.list().then(setProducts).catch(() => setProducts([]));
    api.users.list().then(setUsers).catch(() => setUsers([]));
    api.orders.list().then(setOrders).catch(() => setOrders([]));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const resetProductForm = () => {
    setProductForm(emptyProductForm);
    setEditingProductId(null);
  };

  const handleProductSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    const payload = {
      name: productForm.name,
      description: productForm.description || null,
      images: productForm.images.filter(Boolean).slice(0, 3),
      price: productForm.price ? Number(productForm.price) : null,
      category: productForm.category || null,
      tags: productForm.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      country: productForm.country,
      related_product_ids: productForm.related_product_ids
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean),
      variants: productForm.variants
        .filter((v) => v.sku && v.price)
        .map((v) => ({
          sku: v.sku,
          color: v.color || null,
          size: v.size || null,
          price: Number(v.price),
          stock: Number(v.stock) || 0,
        })),
    };

    try {
      if (editingProductId) {
        await api.products.update(editingProductId, payload);
        setMessage('Product updated.');
      } else {
        await api.products.create(payload);
        setMessage('Product created.');
      }
      resetProductForm();
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const startEditProduct = (product: Product) => {
    setEditingProductId(product.id);
    setProductForm({
      name: product.name,
      description: product.description ?? '',
      images: [
        product.images[0] ?? '',
        product.images[1] ?? '',
        product.images[2] ?? '',
      ],
      price: product.price?.toString() ?? '',
      category: product.category ?? '',
      tags: product.tags.join(', '),
      country: product.country,
      related_product_ids: product.related_product_ids.join(', '),
      variants:
        product.variants.length > 0
          ? product.variants.map((v) => ({
              sku: v.sku,
              color: v.color ?? '',
              size: v.size ?? '',
              price: v.price.toString(),
              stock: v.stock.toString(),
            }))
          : [{ sku: '', color: '', size: '', price: '', stock: '0' }],
    });
    setTab('products');
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Delete this product?')) return;
    await api.products.delete(id);
    loadAll();
  };

  const handleUserUpdate = async (
    id: string,
    field: 'status' | 'role',
    value: UserStatus | UserRole,
  ) => {
    await api.users.update(id, { [field]: value });
    loadAll();
  };

  const handleOrderStatus = async (id: string, status: OrderStatus) => {
    await api.orders.update(id, status);
    loadAll();
  };

  return (
    <div className="admin-page">
      <h1>Admin Setup</h1>
      <div className="tab-bar">
        {(['products', 'users', 'orders'] as AdminTab[]).map((t) => (
          <button
            key={t}
            type="button"
            className={tab === t ? 'active' : ''}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {message && <p className="form-success">{message}</p>}
      {error && <p className="form-error">{error}</p>}

      {tab === 'products' && (
        <div className="admin-section">
          <form className="form-card admin-form" onSubmit={handleProductSubmit}>
            <h2>{editingProductId ? 'Edit Product' : 'New Product'}</h2>
            <label>
              Name
              <input
                value={productForm.name}
                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                required
              />
            </label>
            <label>
              Description
              <textarea
                value={productForm.description}
                onChange={(e) =>
                  setProductForm({ ...productForm, description: e.target.value })
                }
              />
            </label>
            {[0, 1, 2].map((i) => (
              <label key={i}>
                Image URL {i + 1}
                <input
                  value={productForm.images[i]}
                  onChange={(e) => {
                    const images = [...productForm.images];
                    images[i] = e.target.value;
                    setProductForm({ ...productForm, images });
                  }}
                />
              </label>
            ))}
            <div className="form-row">
              <label>
                Price (optional)
                <input
                  type="number"
                  step="0.01"
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                />
              </label>
              <label>
                Category
                <input
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                />
              </label>
              <label>
                Country
                <select
                  value={productForm.country}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      country: e.target.value as ProductCountry,
                    })
                  }
                >
                  <option value="Global">Global</option>
                  <option value="India">India</option>
                  <option value="Sweden">Sweden</option>
                </select>
              </label>
            </div>
            <label>
              Tags (comma-separated)
              <input
                value={productForm.tags}
                onChange={(e) => setProductForm({ ...productForm, tags: e.target.value })}
              />
            </label>
            <label>
              Related product IDs (comma-separated UUIDs)
              <input
                value={productForm.related_product_ids}
                onChange={(e) =>
                  setProductForm({ ...productForm, related_product_ids: e.target.value })
                }
              />
            </label>

            <h3>Variants (optional)</h3>
            {productForm.variants.map((variant, idx) => (
              <div key={idx} className="variant-row form-row">
                <input
                  placeholder="SKU"
                  value={variant.sku}
                  onChange={(e) => {
                    const variants = [...productForm.variants];
                    variants[idx] = { ...variants[idx], sku: e.target.value };
                    setProductForm({ ...productForm, variants });
                  }}
                />
                <input
                  placeholder="Color"
                  value={variant.color}
                  onChange={(e) => {
                    const variants = [...productForm.variants];
                    variants[idx] = { ...variants[idx], color: e.target.value };
                    setProductForm({ ...productForm, variants });
                  }}
                />
                <input
                  placeholder="Size"
                  value={variant.size}
                  onChange={(e) => {
                    const variants = [...productForm.variants];
                    variants[idx] = { ...variants[idx], size: e.target.value };
                    setProductForm({ ...productForm, variants });
                  }}
                />
                <input
                  placeholder="Price"
                  type="number"
                  step="0.01"
                  value={variant.price}
                  onChange={(e) => {
                    const variants = [...productForm.variants];
                    variants[idx] = { ...variants[idx], price: e.target.value };
                    setProductForm({ ...productForm, variants });
                  }}
                />
                <input
                  placeholder="Stock"
                  type="number"
                  value={variant.stock}
                  onChange={(e) => {
                    const variants = [...productForm.variants];
                    variants[idx] = { ...variants[idx], stock: e.target.value };
                    setProductForm({ ...productForm, variants });
                  }}
                />
              </div>
            ))}
            <button
              type="button"
              className="secondary"
              onClick={() =>
                setProductForm({
                  ...productForm,
                  variants: [
                    ...productForm.variants,
                    { sku: '', color: '', size: '', price: '', stock: '0' },
                  ],
                })
              }
            >
              Add variant
            </button>
            <div className="form-actions">
              <button type="submit">{editingProductId ? 'Update' : 'Create'} product</button>
              {editingProductId && (
                <button type="button" className="secondary" onClick={resetProductForm}>
                  Cancel edit
                </button>
              )}
            </div>
          </form>

          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Country</th>
                <th>Variants</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td>{p.country}</td>
                  <td>{p.variants.length}</td>
                  <td className="table-actions">
                    <button type="button" onClick={() => startEditProduct(p)}>
                      Edit
                    </button>
                    <button type="button" className="danger" onClick={() => handleDeleteProduct(p.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'users' && (
        <table className="data-table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Name</th>
              <th>Status</th>
              <th>Role</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.email}</td>
                <td>
                  {u.first_name} {u.last_name}
                </td>
                <td>
                  <select
                    value={u.status}
                    onChange={(e) =>
                      handleUserUpdate(u.id, 'status', e.target.value as UserStatus)
                    }
                  >
                    <option value="created">created</option>
                    <option value="verified">verified</option>
                    <option value="restricted">restricted</option>
                  </select>
                </td>
                <td>
                  <select
                    value={u.role}
                    onChange={(e) =>
                      handleUserUpdate(u.id, 'role', e.target.value as UserRole)
                    }
                  >
                    <option value="customer">customer</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td>{new Date(u.updated_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {tab === 'orders' && (
        <table className="data-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>User</th>
              <th>Status</th>
              <th>Items</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{o.id.slice(0, 8)}...</td>
                <td>{o.user_id.slice(0, 8)}...</td>
                <td>
                  <select
                    value={o.status}
                    onChange={(e) =>
                      handleOrderStatus(o.id, e.target.value as OrderStatus)
                    }
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
                <td>{o.items.length}</td>
                <td>{new Date(o.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
