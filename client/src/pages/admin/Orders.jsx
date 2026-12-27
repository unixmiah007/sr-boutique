import { useEffect, useState } from 'react';
import { api, money } from '../../api.js';

const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);

  const load = () => api('/api/admin/orders').then(setOrders);

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <h1>Orders</h1>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>{order.number}</td>
                <td>
                  {order.customer.name}
                  <br />
                  <small>{order.customer.email}</small>
                </td>
                <td>{money(order.total)}</td>
                <td>
                  <select
                    value={order.status}
                    onChange={async (event) => {
                      await api(`/api/admin/orders/${order.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ status: event.target.value }),
                      });
                      load();
                    }}
                  >
                    {statuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!orders.length ? <p className="empty-state">No orders yet.</p> : null}
      </div>
    </div>
  );
}
