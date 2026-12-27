import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useStore } from '../context/StoreContext.jsx';
import SocialLinks from './SocialLinks.jsx';

export default function Header() {
  const { cartCount, wishlist } = useStore();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [announcement, setAnnouncement] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api('/api/categories').then(setCategories).catch(() => {});
    api('/api/content')
      .then((content) => setAnnouncement(content.announcement || ''))
      .catch(() => {});
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const onSearch = (event) => {
    event.preventDefault();
    const value = query.trim();
    navigate(value ? `/shop?q=${encodeURIComponent(value)}` : '/shop');
    setOpen(false);
  };

  return (
    <header className="site-header">
      {announcement ? <div className="announcement">{announcement}</div> : null}
      <div className="header-bar">
        <button className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">
          <span />
          <span />
        </button>
        <Link to="/" className="brand">
          SR <em>Boutique</em>
        </Link>
        <nav className="desktop-nav">
          {categories.slice(0, 5).map((category) => (
            <NavLink key={category.id} to={`/shop/${category.slug}`}>
              {category.name}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <form className="search-inline" onSubmit={onSearch}>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search sarees, lehengas..."
              aria-label="Search products"
            />
          </form>
          <Link to="/wishlist" className="icon-link" aria-label="Wishlist">
            ♡{wishlist.length ? <b>{wishlist.length}</b> : null}
          </Link>
          <Link to="/cart" className="icon-link" aria-label="Shopping bag">
            Bag{cartCount ? <b>{cartCount}</b> : null}
          </Link>
          <SocialLinks className="social-header" />
        </div>
      </div>
      <form className="search-mobile" onSubmit={onSearch}>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search sarees, lehengas & more"
          aria-label="Search products"
        />
      </form>
      {open ? (
        <div className="drawer-backdrop" onClick={() => setOpen(false)}>
          <aside className="drawer" onClick={(event) => event.stopPropagation()}>
            <div className="drawer-head">
              <strong>Menu</strong>
              <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close menu">
                ×
              </button>
            </div>
            <NavLink to="/" onClick={() => setOpen(false)}>
              Home
            </NavLink>
            {categories.map((category) => (
              <NavLink key={category.id} to={`/shop/${category.slug}`} onClick={() => setOpen(false)}>
                {category.name}
              </NavLink>
            ))}
            <NavLink to="/shop?occasion=wedding" onClick={() => setOpen(false)}>
              Wedding edit
            </NavLink>
            <NavLink to="/wishlist" onClick={() => setOpen(false)}>
              Wishlist
            </NavLink>
            <NavLink to="/admin" onClick={() => setOpen(false)}>
              Admin studio
            </NavLink>
          </aside>
        </div>
      ) : null}
    </header>
  );
}
