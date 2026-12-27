import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import SocialLinks from './SocialLinks.jsx';

export default function Footer() {
  const [note, setNote] = useState('SR Boutique ships worldwide.');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api('/api/content').then((content) => setNote(content.footerNote || note)).catch(() => {});
    api('/api/categories').then(setCategories).catch(() => {});
  }, []);

  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <div className="brand">
            SR <em>Boutique</em>
          </div>
          <p>{note}</p>
          <SocialLinks className="social-footer" />
        </div>
        <div>
          <h3>Shop</h3>
          {categories.map((category) => (
            <Link key={category.id} to={`/shop/${category.slug}`}>
              {category.name}
            </Link>
          ))}
        </div>
        <div>
          <h3>Studio</h3>
          <Link to="/shop?occasion=wedding">Wedding edit</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/admin">Admin studio</Link>
        </div>
      </div>
      <p className="copyright">© {new Date().getFullYear()} SR Boutique. Photography via Pexels.</p>
    </footer>
  );
}
