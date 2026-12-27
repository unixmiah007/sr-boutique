import { useEffect, useState } from 'react';
import { api, money } from '../../api.js';

const blank = {
  name: '',
  category: 'sarees',
  price: '',
  compareAt: '',
  description: '',
  fabric: '',
  stock: 5,
  images: '',
  sizes: 'S, M, L, XL',
  featured: false,
  bestseller: false,
  newArrival: true,
  madeToMeasure: true,
  readyToShip: false,
  active: true,
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const load = () => {
    api('/api/admin/products').then(setProducts);
    api('/api/admin/categories').then(setCategories);
  };

  useEffect(() => {
    load();
  }, []);

  const onChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  };

  const startEdit = (product) => {
    setEditing(product.id);
    setForm({
      ...product,
      compareAt: product.compareAt || '',
      images: (product.images || []).join(', '),
      sizes: (product.sizes || []).join(', '),
    });
  };

  const save = async (event) => {
    event.preventDefault();
    setError('');
    const payload = {
      ...form,
      price: Number(form.price),
      compareAt: form.compareAt,
      stock: Number(form.stock),
      images: String(form.images)
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      sizes: String(form.sizes)
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    };
    try {
      if (editing) {
        await api(`/api/admin/products/${editing}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await api('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) });
      }
      setForm(blank);
      setEditing(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const data = new FormData();
    data.append('image', file);
    const result = await api('/api/admin/uploads', { method: 'POST', body: data });
    setForm((current) => ({
      ...current,
      images: current.images ? `${current.images}, ${result.url}` : result.url,
    }));
  };

  return (
    <div>
      <h1>Products</h1>
      <form className="form-card admin-form" onSubmit={save}>
        <h2>{editing ? 'Edit product' : 'Add product'}</h2>
        <div className="form-row">
          <label>
            Name
            <input name="name" value={form.name} onChange={onChange} required />
          </label>
          <label>
            Category
            <select name="category" value={form.category} onChange={onChange}>
              {categories.map((category) => (
                <option key={category.id} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="form-row">
          <label>
            Price
            <input name="price" type="number" value={form.price} onChange={onChange} required />
          </label>
          <label>
            Compare at
            <input name="compareAt" type="number" value={form.compareAt} onChange={onChange} />
          </label>
          <label>
            Stock
            <input name="stock" type="number" value={form.stock} onChange={onChange} />
          </label>
        </div>
        <label>
          Description
          <textarea name="description" value={form.description} onChange={onChange} rows="3" />
        </label>
        <label>
          Fabric
          <input name="fabric" value={form.fabric} onChange={onChange} />
        </label>
        <label>
          Image URLs
          <input name="images" value={form.images} onChange={onChange} placeholder="/images/products/saree-1.jpg" />
        </label>
        <label>
          Upload image
          <input type="file" accept="image/*" onChange={upload} />
        </label>
        <label>
          Sizes
          <input name="sizes" value={form.sizes} onChange={onChange} />
        </label>
        <div className="check-row">
          {['featured', 'bestseller', 'newArrival', 'madeToMeasure', 'readyToShip', 'active'].map((key) => (
            <label key={key}>
              <input type="checkbox" name={key} checked={Boolean(form[key])} onChange={onChange} />
              {key}
            </label>
          ))}
        </div>
        {error ? <p className="form-error">{error}</p> : null}
        <div className="hero-actions">
          <button className="btn">{editing ? 'Save changes' : 'Create product'}</button>
          {editing ? (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setEditing(null);
                setForm(blank);
              }}
            >
              Cancel
            </button>
          ) : null}
        </div>
      </form>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Piece</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.name}</td>
                <td>{product.category}</td>
                <td>{money(product.price)}</td>
                <td>{product.stock}</td>
                <td className="table-actions">
                  <button className="text-btn" onClick={() => startEdit(product)}>
                    Edit
                  </button>
                  <button
                    className="text-btn"
                    onClick={async () => {
                      await api(`/api/admin/products/${product.id}`, { method: 'DELETE' });
                      load();
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
