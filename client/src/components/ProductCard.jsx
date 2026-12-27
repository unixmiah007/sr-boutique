import { Link } from 'react-router-dom';
import { money } from '../api.js';
import { useStore } from '../context/StoreContext.jsx';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const saved = wishlist.some((item) => item.id === product.id);

  return (
    <article className="product-card">
      <Link to={`/product/${product.slug}`} className="product-media">
        <img src={product.images?.[0]} alt={product.name} loading="lazy" />
        {product.newArrival ? <span className="chip">New</span> : null}
        {product.readyToShip ? <span className="chip chip-alt">Ready to ship</span> : null}
      </Link>
      <div className="product-body">
        <button
          className={`wish-btn ${saved ? 'saved' : ''}`}
          onClick={() => toggleWishlist(product)}
          aria-label="Toggle wishlist"
        >
          {saved ? '♥' : '♡'}
        </button>
        <p className="eyebrow">{product.category.replace('-', ' ')}</p>
        <Link to={`/product/${product.slug}`}>
          <h3>{product.name}</h3>
        </Link>
        <div className="price-row">
          <strong>{money(product.price)}</strong>
          {product.compareAt ? <s>{money(product.compareAt)}</s> : null}
        </div>
        <button className="btn btn-ghost" onClick={() => addToCart(product)}>
          Add to bag
        </button>
      </div>
    </article>
  );
}
