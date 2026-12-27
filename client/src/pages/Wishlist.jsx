import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import { useStore } from '../context/StoreContext.jsx';

export default function Wishlist() {
  const { wishlist } = useStore();
  if (!wishlist.length) {
    return (
      <div className="section empty-state">
        <h1>No saved pieces yet</h1>
        <Link className="btn" to="/shop">
          Browse the collection
        </Link>
      </div>
    );
  }
  return (
    <div className="section">
      <div className="section-head">
        <h1>Wishlist</h1>
      </div>
      <div className="product-grid">
        {wishlist.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
