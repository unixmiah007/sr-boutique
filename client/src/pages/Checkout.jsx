import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, money } from '../api.js';
import { useStore } from '../context/StoreContext.jsx';

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useStore();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: 'United States',
    notes: '',
  });

  if (!cart.length) {
    return (
      <div className="section empty-state">
        <h1>Add pieces before checkout</h1>
        <Link className="btn" to="/shop">
          Shop now
        </Link>
      </div>
    );
  }

  const onChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const onSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const order = await api('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customer: form,
          notes: form.notes,
          items: cart,
        }),
      });
      clearCart();
      navigate(`/order/${order.number}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="section checkout-page">
      <div className="section-head">
        <h1>Checkout</h1>
        <p>Demo checkout — orders are saved for the admin studio. No card is charged.</p>
      </div>
      <form className="checkout-layout" onSubmit={onSubmit}>
        <div className="form-card">
          <label>
            Full name
            <input name="name" value={form.name} onChange={onChange} required />
          </label>
          <label>
            Email
            <input type="email" name="email" value={form.email} onChange={onChange} required />
          </label>
          <label>
            Phone
            <input name="phone" value={form.phone} onChange={onChange} />
          </label>
          <label>
            Address
            <input name="address" value={form.address} onChange={onChange} required />
          </label>
          <div className="form-row">
            <label>
              City
              <input name="city" value={form.city} onChange={onChange} required />
            </label>
            <label>
              Country
              <input name="country" value={form.country} onChange={onChange} required />
            </label>
          </div>
          <label>
            Fit or delivery notes
            <textarea name="notes" value={form.notes} onChange={onChange} rows="4" />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button className="btn" disabled={saving}>
            {saving ? 'Placing order…' : 'Place order'}
          </button>
        </div>
        <aside className="summary-card">
          <h2>Order</h2>
          {cart.map((item) => (
            <p key={`${item.productId}-${item.size}`}>
              {item.name} × {item.quantity} <span>{money(item.price * item.quantity)}</span>
            </p>
          ))}
          <p className="total">
            Subtotal <span>{money(cartTotal)}</span>
          </p>
        </aside>
      </form>
    </div>
  );
}
