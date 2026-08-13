import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import type { Product } from '../types';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.products
      .get(id)
      .then(async (data) => {
        setProduct(data);
        if (data.related_product_ids.length) {
          const items = await Promise.all(
            data.related_product_ids.map((rid) =>
              api.products.get(rid).catch(() => null),
            ),
          );
          setRelated(items.filter(Boolean) as Product[]);
        } else {
          setRelated([]);
        }
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page-loading">Loading product...</div>;
  if (!product) return <p>Product not found. <Link to="/">Back to catalog</Link></p>;

  return (
    <div className="product-detail">
      <Link to="/" className="back-link">
        ← Back to catalog
      </Link>
      <div className="product-detail-layout">
        <div className="product-images">
          {product.images.length ? (
            product.images.map((img) => (
              <img key={img} src={img} alt={product.name} />
            ))
          ) : (
            <div className="product-thumb placeholder large">No image</div>
          )}
        </div>
        <div className="product-info">
          <h1>{product.name}</h1>
          <p className="product-meta">
            {product.category} · {product.country}
          </p>
          {product.price !== null && <p className="product-price">${product.price}</p>}
          <p>{product.description}</p>
          {product.tags.length > 0 && (
            <p className="tag-list">
              {product.tags.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </p>
          )}
          {product.variants.length > 0 && (
            <div className="variants-block">
              <h2>Variants</h2>
              <ul>
                {product.variants.map((v) => (
                  <li key={v.id}>
                    {v.color} · {v.size} · SKU {v.sku} · ${v.price} · Stock {v.stock}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
      {related.length > 0 && (
        <section className="related-products">
          <h2>Related Products</h2>
          <div className="product-grid compact">
            {related.map((rp) => (
              <Link key={rp.id} to={`/products/${rp.id}`} className="product-card">
                <h3>{rp.name}</h3>
                <p className="product-meta">{rp.category}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
