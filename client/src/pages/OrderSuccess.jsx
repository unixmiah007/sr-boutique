import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, money } from '../api.js';

export default function OrderSuccess() {
  const { number } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api(`/api/orders/${number}`).then(setOrder).catch(() => setOrder(false));
  }, [number]);

  if (order === false) return <div className="section empty-state">Order not found.</div>;
  if (!order) return <div className="page-loading">Confirming your order…</div>;

  return (
    <div className="section empty-state">
      <p className="eyebrow">Thank you</p>
      <h1>Order {order.number}</h1>
      <p>
        We saved your order for {order.customer.name}. Total {money(order.total)}.
      </p>
      <Link className="btn" to="/shop">
        Keep shopping
      </Link>
    </div>
  );
}
