import { useEffect, useState } from 'react';
import { api } from '../../api.js';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', image: '', sortOrder: 1 });

  const load = () => api('/api/admin/categories').then(setCategories);

  useEffect(() => {
    load();
  }, []);

  const save = async (event) => {
    event.preventDefault();
    await api('/api/admin/categories', { method: 'POST', body: JSON.stringify(form) });
    setForm({ name: '', description: '', image: '', sortOrder: categories.length + 1 });
    load();
  };

  return (
    <div>
      <h1>Categories</h1>
      <form className="form-card admin-form" onSubmit={save}>
        <label>
          Name
          <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
        </label>
        <label>
          Description
          <input
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
        </label>
        <label>
          Image URL
          <input value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} />
        </label>
        <button className="btn">Add category</button>
      </form>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Slug</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id}>
                <td>{category.name}</td>
                <td>{category.slug}</td>
                <td>
                  <button
                    className="text-btn"
                    onClick={async () => {
                      await api(`/api/admin/categories/${category.id}`, { method: 'DELETE' });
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
