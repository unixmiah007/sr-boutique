import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';

export default function Home() {
  const [content, setContent] = useState(null);
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [slide, setSlide] = useState(0);
  const slideCount = content?.heroSlides?.length || 0;

  const goTo = (index) => {
    if (!slideCount) return;
    setSlide((index + slideCount) % slideCount);
  };

  useEffect(() => {
    Promise.all([
      api('/api/content'),
      api('/api/categories'),
      api('/api/products?featured=true'),
    ])
      .then(([nextContent, nextCategories, nextFeatured]) => {
        setContent(nextContent);
        setCategories(nextCategories);
        setFeatured(nextFeatured.slice(0, 8));
      })
      .catch(() => setContent({ heroSlides: [], trustBadges: [], occasions: [], about: { title: '', body: '' } }));
  }, []);

  useEffect(() => {
    if (!slideCount) return undefined;
    const timer = setInterval(() => {
      setSlide((current) => (current + 1) % slideCount);
    }, 6500);
    return () => clearInterval(timer);
  }, [slideCount]);

  if (!content) return <div className="page-loading">Loading the boutique…</div>;

  const hero = content.heroSlides[slide] || content.heroSlides[0];

  return (
    <div className="home">
      <section className="hero">
        <img src={hero.image} alt="" style={{ objectPosition: hero.imagePosition || 'center 30%' }} />
        <div className="hero-copy">
          <p className="eyebrow">{hero.eyebrow}</p>
          <h1>{hero.title}</h1>
          <p>{hero.subtitle}</p>
          <div className="hero-actions">
            <Link className="btn" to={hero.ctaHref}>
              {hero.ctaLabel}
            </Link>
            <Link className="btn btn-light" to="/shop">
              Shop all
            </Link>
          </div>
        </div>
        <button className="hero-nav prev" onClick={() => goTo(slide - 1)} aria-label="Previous slide">
          ‹
        </button>
        <button className="hero-nav next" onClick={() => goTo(slide + 1)} aria-label="Next slide">
          ›
        </button>
        <div className="hero-dots">
          {content.heroSlides.map((item, index) => (
            <button
              key={item.id}
              className={index === slide ? 'active' : ''}
              onClick={() => goTo(index)}
              aria-label={`Show slide ${index + 1}`}
            />
          ))}
        </div>
      </section>

      <section className="trust-row">
        {content.trustBadges.map((badge) => (
          <article key={badge.id}>
            <strong>{badge.label}</strong>
            <span>{badge.detail}</span>
          </article>
        ))}
      </section>

      <section className="section">
        <div className="section-head">
          <p className="eyebrow">The wardrobe</p>
          <h2>Shop by category</h2>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <Link key={category.id} to={`/shop/${category.slug}`} className="category-tile">
              <img src={category.image} alt={category.name} />
              <span>{category.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <p className="eyebrow">Wedding calendar</p>
          <h2>Dress for every event</h2>
        </div>
        <div className="occasion-row">
          {content.occasions.map((occasion) => (
            <Link key={occasion.id} to={`/shop?occasion=${occasion.slug}`} className="occasion-card">
              <img src={occasion.image} alt={occasion.name} />
              <span>{occasion.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <p className="eyebrow">Studio picks</p>
          <h2>Featured this week</h2>
          <Link to="/shop">View all</Link>
        </div>
        <div className="product-grid">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="about-band">
        <div>
          <p className="eyebrow">About the house</p>
          <h2>{content.about.title}</h2>
          <p>{content.about.body}</p>
        </div>
        <img src="/images/occasions/bridal.jpg" alt="Bridal jewellery and attire" />
      </section>
    </div>
  );
}
