import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';

export default function Shop() {
  const { category } = useParams();
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const sort = params.get('sort') || '';
  const occasion = params.get('occasion') || '';
  const q = params.get('q') || '';

  const query = useMemo(() => {
    const search = new URLSearchParams();
    if (category) search.set('category', category);
    if (occasion) search.set('occasion', occasion);
    if (q) search.set('q', q);
    if (sort) search.set('sort', sort);
    return search.toString();
  }, [category, occasion, q, sort]);

  useEffect(() => {
    api('/api/categories').then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    api(`/api/products?${query}`)
      .then(setProducts)
      .finally(() => setLoading(false));
  }, [query]);

  const title = category
    ? categories.find((item) => item.slug === category)?.name || category
    : q
      ? `Results for “${q}”`
      : occasion
        ? `${occasion} edit`
        : 'All clothing';

  return (
    <div className="section shop-page">
      <div className="section-head">
        <p className="eyebrow">Collection</p>
        <h1>{title}</h1>
        <p>{products.length} pieces</p>
      </div>
      <div className="shop-toolbar">
        <div className="filter-pills">
          <Link className={!category ? 'active' : ''} to="/shop">
            All
          </Link>
          {categories.map((item) => (
            <Link key={item.id} className={category === item.slug ? 'active' : ''} to={`/shop/${item.slug}`}>
              {item.name}
            </Link>
          ))}
        </div>
        <select
          value={sort}
          onChange={(event) => {
            const next = new URLSearchParams(params);
            if (event.target.value) next.set('sort', event.target.value);
            else next.delete('sort');
            setParams(next);
          }}
        >
          <option value="">Featured</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="rating">Top rated</option>
        </select>
      </div>
      {loading ? (
        <div className="page-loading">Gathering pieces…</div>
      ) : products.length ? (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="empty-state">No pieces match this edit yet.</div>
      )}
    </div>
  );
}
