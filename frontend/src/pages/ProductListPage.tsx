import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import type { Product, ProductCountry, ProductFacets, ProductFilters } from '../types';

export function ProductListPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [facets, setFacets] = useState<ProductFacets>({ categories: [], tags: [], countries: [] });
  const [filters, setFilters] = useState<ProductFilters>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.products.facets().then(setFacets).catch(() => undefined);
  }, []);

  useEffect(() => {
    setLoading(true);
    api.products
      .list(filters)
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <div className="catalog-page">
      <h1>Store Catalog</h1>
      <div className="catalog-layout">
        <aside className="facet-panel">
          <h2>Filters</h2>
          <label>
            Search
            <input
              type="search"
              placeholder="Search products..."
              value={filters.search ?? ''}
              onChange={(e) => setFilters({ ...filters, search: e.target.value || undefined })}
            />
          </label>
          <label>
            Category
            <select
              value={filters.category ?? ''}
              onChange={(e) =>
                setFilters({ ...filters, category: e.target.value || undefined })
              }
            >
              <option value="">All</option>
              {facets.categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label>
            Country
            <select
              value={filters.country ?? ''}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  country: (e.target.value as ProductCountry) || undefined,
                })
              }
            >
              <option value="">All</option>
              {facets.countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label>
            Tag
            <select
              value={filters.tag ?? ''}
              onChange={(e) => setFilters({ ...filters, tag: e.target.value || undefined })}
            >
              <option value="">All</option>
              {facets.tags.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="secondary"
            onClick={() => setFilters({})}
          >
            Clear filters
          </button>
        </aside>

        <section className="product-grid">
          {loading ? (
            <p>Loading products...</p>
          ) : products.length === 0 ? (
            <p>No products found.</p>
          ) : (
            products.map((product) => {
              const displayPrice =
                product.price ??
                (product.variants.length
                  ? Math.min(...product.variants.map((v) => v.price))
                  : null);
              return (
                <Link key={product.id} to={`/products/${product.id}`} className="product-card">
                  {product.images[0] ? (
                    <img src={product.images[0]} alt={product.name} className="product-thumb" />
                  ) : (
                    <div className="product-thumb placeholder">No image</div>
                  )}
                  <h3>{product.name}</h3>
                  <p className="product-meta">
                    {product.category} · {product.country}
                  </p>
                  {displayPrice !== null && <p className="product-price">${displayPrice}</p>}
                </Link>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}
