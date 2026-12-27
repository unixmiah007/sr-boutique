import { Link } from 'react-router-dom';
import { money } from '../api.js';
import { useStore } from '../context/StoreContext.jsx';

export default function Cart() {
  const { cart, cartTotal, updateQty, removeFromCart } = useStore();
  const shipping = cartTotal >= 150 || cartTotal === 0 ? 0 : 18;

  if (!cart.length) {
    return (
      <div className="section empty-state">
        <h1>Your bag is empty</h1>
        <Link className="btn" to="/shop">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="section cart-page">
      <div className="section-head">
        <h1>Shopping bag</h1>
      </div>
      <div className="cart-layout">
        <div className="cart-list">
          {cart.map((item, index) => (
            <article key={`${item.productId}-${item.size}-${index}`} className="cart-item">
              <img src={item.image} alt={item.name} />
              <div>
                <Link to={`/product/${item.slug}`}>{item.name}</Link>
                <p>
                  {item.size} · {item.color}
                </p>
                <strong>{money(item.price)}</strong>
                <div className="qty-row">
                  <button onClick={() => updateQty(index, item.quantity - 1)}>−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQty(index, item.quantity + 1)}>+</button>
                </div>
              </div>
              <button className="text-btn" onClick={() => removeFromCart(index)}>
                Remove
              </button>
            </article>
          ))}
        </div>
        <aside className="summary-card">
          <h2>Summary</h2>
          <p>
            Subtotal <span>{money(cartTotal)}</span>
          </p>
          <p>
            Shipping <span>{shipping ? money(shipping) : 'Free'}</span>
          </p>
          <p className="total">
            Total <span>{money(cartTotal + shipping)}</span>
          </p>
          <Link className="btn" to="/checkout">
            Checkout
          </Link>
        </aside>
      </div>
    </div>
  );
}
