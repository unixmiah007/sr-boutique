import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { setToken } from '../../api.js';

export default function AdminLayout() {
  const navigate = useNavigate();
  return (
    <div className="admin-shell">
      <aside className="admin-nav">
        <strong>SR Studio</strong>
        <NavLink to="/admin" end>
          Overview
        </NavLink>
        <NavLink to="/admin/products">Products</NavLink>
        <NavLink to="/admin/categories">Categories</NavLink>
        <NavLink to="/admin/content">Homepage</NavLink>
        <NavLink to="/admin/orders">Orders</NavLink>
        <NavLink to="/">View store</NavLink>
        <button
          className="text-btn"
          onClick={() => {
            setToken(null);
            navigate('/admin/login');
          }}
        >
          Log out
        </button>
      </aside>
      <div className="admin-main">
        <Outlet />
      </div>
    </div>
  );
}
