import { useEffect, useState } from 'react';

interface Variant {
  sku: string;
  color: string;
  size: string;
  price: number;
}

interface Product {
  id: string;
  name: string;
  variants: Variant[];
}

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:8081' || 'http://localhost:8000';

  useEffect(() => {
    fetch(`${backendUrl}/api/products`)
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => console.error("Error fetching products:", err));
  }, [backendUrl]);

  return (
    <div>
      <h1>Store Catalog</h1>
      {products.map((p) => (
        <div key={p.id}>
          <h2>{p.name}</h2>
          Variants:
          <ul>
            {p.variants.map((v) => (
              <li key={v.sku}>
                {v.color} - {v.size} | ${v.price}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default App;