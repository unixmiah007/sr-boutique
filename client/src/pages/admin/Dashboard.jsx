import { useEffect, useState } from 'react';
import { api, money } from '../../api.js';

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api('/api/admin/stats').then(setStats);
  }, []);

  if (!stats) return <div className="page-loading">Loading studio…</div>;

  return (
    <div>
      <h1>Overview</h1>
      <div className="stat-grid">
        <article>
          <span>Products</span>
          <strong>{stats.products}</strong>
        </article>
        <article>
          <span>Categories</span>
          <strong>{stats.categories}</strong>
        </article>
        <article>
          <span>Orders</span>
          <strong>{stats.orders}</strong>
        </article>
        <article>
          <span>Revenue</span>
          <strong>{money(stats.revenue)}</strong>
        </article>
      </div>
    </div>
  );
}
