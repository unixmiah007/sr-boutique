import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, money } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import { useStore } from '../context/StoreContext.jsx';

export default function Product() {
  const { slug } = useParams();
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const [data, setData] = useState(null);
  const [image, setImage] = useState('');
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    api(`/api/products/${slug}`).then((payload) => {
      setData(payload);
      setImage(payload.product.images[0]);
      setSize(payload.product.sizes[0]);
    });
  }, [slug]);

  if (!data) return <div className="page-loading">Opening the piece…</div>;

  const { product, related, reviews } = data;
  const saved = wishlist.some((item) => item.id === product.id);

  return (
    <div className="product-page">
      <div className="product-layout">
        <div className="gallery">
          <img className="gallery-main" src={image} alt={product.name} />
          <div className="gallery-thumbs">
            {product.images.map((src) => (
              <button key={src} className={src === image ? 'active' : ''} onClick={() => setImage(src)}>
                <img src={src} alt="" />
              </button>
            ))}
          </div>
        </div>
        <div className="product-info">
          <p className="eyebrow">{product.category.replace('-', ' ')}</p>
          <h1>{product.name}</h1>
          <div className="price-row">
            <strong>{money(product.price)}</strong>
            {product.compareAt ? <s>{money(product.compareAt)}</s> : null}
          </div>
          <p className="rating">
            {product.rating} ★ · {product.reviewCount} reviews
          </p>
          <p>{product.description}</p>
          <p className="meta-line">Fabric: {product.fabric}</p>
          <div className="size-row">
            {product.sizes.map((item) => (
              <button key={item} className={item === size ? 'active' : ''} onClick={() => setSize(item)}>
                {item}
              </button>
            ))}
          </div>
          <div className="qty-row">
            <button onClick={() => setQty((value) => Math.max(1, value - 1))}>−</button>
            <span>{qty}</span>
            <button onClick={() => setQty((value) => value + 1)}>+</button>
          </div>
          <div className="product-cta">
            <button className="btn" onClick={() => addToCart(product, { size, quantity: qty })}>
              Add to bag
            </button>
            <button className="btn btn-ghost" onClick={() => toggleWishlist(product)}>
              {saved ? 'Saved' : 'Wishlist'}
            </button>
          </div>
          <ul className="perk-list">
            {product.madeToMeasure ? <li>Made-to-measure available</li> : null}
            {product.readyToShip ? <li>Ready to ship</li> : <li>Studio finishing before dispatch</li>}
            <li>Complimentary shipping over $150</li>
          </ul>
        </div>
      </div>

      {reviews.length ? (
        <section className="section">
          <div className="section-head">
            <h2>What clients said</h2>
          </div>
          <div className="review-grid">
            {reviews.map((review) => (
              <article key={review.id}>
                <strong>{review.name}</strong>
                <span>{review.location}</span>
                <p>{review.text}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {related.length ? (
        <section className="section">
          <div className="section-head">
            <h2>You may also like</h2>
            <Link to={`/shop/${product.category}`}>More</Link>
          </div>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}

      <div className="mobile-buybar">
        <strong>{money(product.price)}</strong>
        <button className="btn" onClick={() => addToCart(product, { size, quantity: qty })}>
          Add to bag
        </button>
      </div>
    </div>
  );
}
