import { useEffect, useState } from 'react';
import { api } from '../../api.js';

export default function AdminContent() {
  const [content, setContent] = useState(null);
  const [saved, setSaved] = useState('');

  useEffect(() => {
    api('/api/content').then(setContent);
  }, []);

  if (!content) return <div className="page-loading">Loading homepage content…</div>;

  const save = async (event) => {
    event.preventDefault();
    const next = await api('/api/admin/content', { method: 'PUT', body: JSON.stringify(content) });
    setContent(next);
    setSaved('Homepage content updated');
  };

  return (
    <form className="admin-form" onSubmit={save}>
      <h1>Homepage content</h1>
      <label>
        Announcement bar
        <input
          value={content.announcement || ''}
          onChange={(event) => setContent({ ...content, announcement: event.target.value })}
        />
      </label>
      {(content.heroSlides || []).map((slide, index) => (
        <div className="form-card" key={slide.id}>
          <h2>Hero slide {index + 1}</h2>
          <label>
            Title
            <input
              value={slide.title}
              onChange={(event) => {
                const heroSlides = [...content.heroSlides];
                heroSlides[index] = { ...slide, title: event.target.value };
                setContent({ ...content, heroSlides });
              }}
            />
          </label>
          <label>
            Subtitle
            <input
              value={slide.subtitle}
              onChange={(event) => {
                const heroSlides = [...content.heroSlides];
                heroSlides[index] = { ...slide, subtitle: event.target.value };
                setContent({ ...content, heroSlides });
              }}
            />
          </label>
          <label>
            Image URL
            <input
              value={slide.image}
              onChange={(event) => {
                const heroSlides = [...content.heroSlides];
                heroSlides[index] = { ...slide, image: event.target.value };
                setContent({ ...content, heroSlides });
              }}
            />
          </label>
        </div>
      ))}
      <label>
        About title
        <input
          value={content.about?.title || ''}
          onChange={(event) => setContent({ ...content, about: { ...content.about, title: event.target.value } })}
        />
      </label>
      <label>
        About body
        <textarea
          rows="4"
          value={content.about?.body || ''}
          onChange={(event) => setContent({ ...content, about: { ...content.about, body: event.target.value } })}
        />
      </label>
      <label>
        Footer note
        <input
          value={content.footerNote || ''}
          onChange={(event) => setContent({ ...content, footerNote: event.target.value })}
        />
      </label>
      {saved ? <p>{saved}</p> : null}
      <button className="btn">Save content</button>
    </form>
  );
}
