import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { writeDb } from './store.js';

dotenv.config();

const now = new Date().toISOString();

const categories = [
  { id: 'cat-lehengas', slug: 'lehengas', name: 'Lehengas', description: 'Bridal and celebration lehengas with rich embroidery.', image: '/images/categories/lehengas.jpg', featured: true, sortOrder: 1 },
  { id: 'cat-sarees', slug: 'sarees', name: 'Sarees', description: 'Silk, organza, and ready-to-wear drapes.', image: '/images/categories/sarees.jpg', featured: true, sortOrder: 2 },
  { id: 'cat-salwar', slug: 'salwar-kameez', name: 'Salwar Kameez', description: 'Anarkalis, shararas, and festive suits.', image: '/images/categories/salwar.jpg', featured: true, sortOrder: 3 },
  { id: 'cat-sherwanis', slug: 'sherwanis', name: 'Sherwanis', description: 'Groom and occasion sherwanis.', image: '/images/categories/sherwani.jpg', featured: true, sortOrder: 4 },
  { id: 'cat-kurta', slug: 'kurta-pyjama', name: 'Kurta Pyjama', description: 'Classic and contemporary kurta sets.', image: '/images/categories/kurta.jpg', featured: true, sortOrder: 5 },
  { id: 'cat-jewellery', slug: 'jewellery', name: 'Jewellery', description: 'Kundan, polki, and festive jewellery.', image: '/images/categories/jewelry.jpg', featured: true, sortOrder: 6 },
];

const products = [
  {
    id: 'p1', slug: 'rani-mirror-lehenga', name: 'Rani Mirror Work Lehenga', category: 'lehengas',
    description: 'A flared celebration lehenga with mirror highlights, a structured blouse, and a sheer dupatta. Made for sangeet nights and wedding guests who want movement and sparkle.',
    price: 289, compareAt: 340, images: ['/images/categories/lehengas.jpg', '/images/products/lehenga-1.jpg'],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom'], colors: ['Rani Pink'], fabric: 'Georgette with mirror work',
    occasions: ['sangeet', 'wedding', 'festive'], madeToMeasure: true, readyToShip: false, featured: true, bestseller: true, newArrival: true, stock: 12, rating: 4.8, reviewCount: 36,
  },
  {
    id: 'p2', slug: 'crimson-bridal-lehenga', name: 'Crimson Bridal Lehenga', category: 'lehengas',
    description: 'Deep crimson bridal lehenga with antique gold embroidery. Pair with heirloom jewellery for the wedding ceremony.',
    price: 640, compareAt: 720, images: ['/images/products/lehenga-1.jpg', '/images/hero/bridal.jpg'],
    sizes: ['S', 'M', 'L', 'XL', 'Custom'], colors: ['Crimson'], fabric: 'Velvet and raw silk',
    occasions: ['wedding'], madeToMeasure: true, readyToShip: false, featured: true, bestseller: true, newArrival: false, stock: 6, rating: 4.9, reviewCount: 21,
  },
  {
    id: 'p3', slug: 'rose-gold-bridal-lehenga', name: 'Rose Gold Bridal Lehenga', category: 'lehengas',
    description: 'A softer bridal palette with rose-gold zari and a lightweight cancan for all-day wear.',
    price: 575, compareAt: null, images: ['/images/products/lehenga-2.jpg'],
    sizes: ['S', 'M', 'L', 'Custom'], colors: ['Rose Gold'], fabric: 'Silk blend',
    occasions: ['wedding', 'engagement'], madeToMeasure: true, readyToShip: false, featured: true, bestseller: false, newArrival: true, stock: 5, rating: 4.7, reviewCount: 14,
  },
  {
    id: 'p4', slug: 'garden-red-lehenga', name: 'Garden Red Reception Lehenga', category: 'lehengas',
    description: 'Outdoor-ready red lehenga with a lighter skirt and statement jewellery pairing.',
    price: 420, compareAt: 465, images: ['/images/products/lehenga-3.jpg', '/images/occasions/wedding.jpg'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'], colors: ['Red'], fabric: 'Organza',
    occasions: ['wedding', 'cocktail'], madeToMeasure: true, readyToShip: true, featured: false, bestseller: true, newArrival: false, stock: 9, rating: 4.6, reviewCount: 18,
  },
  {
    id: 'p5', slug: 'windowlight-bridal-lehenga', name: 'Ivory Windowlight Lehenga', category: 'lehengas',
    description: 'Soft ivory bridal lehenga designed for intimate ceremonies and daytime portraits.',
    price: 510, compareAt: null, images: ['/images/products/lehenga-4.jpg'],
    sizes: ['S', 'M', 'L', 'Custom'], colors: ['Ivory'], fabric: 'Tissue silk',
    occasions: ['wedding', 'engagement'], madeToMeasure: true, readyToShip: false, featured: false, bestseller: false, newArrival: true, stock: 4, rating: 4.8, reviewCount: 9,
  },
  {
    id: 'p6', slug: 'teal-brocade-saree', name: 'Teal Brocade Saree', category: 'sarees',
    description: 'A jewel-tone brocade saree with a copper border. Easy to drape for festive dinners and family functions.',
    price: 168, compareAt: 198, images: ['/images/products/saree-1.jpg', '/images/categories/sarees.jpg'],
    sizes: ['Free Size', 'Custom Blouse'], colors: ['Teal'], fabric: 'Banarasi-inspired brocade',
    occasions: ['festive', 'wedding'], madeToMeasure: true, readyToShip: true, featured: true, bestseller: true, newArrival: false, stock: 16, rating: 4.7, reviewCount: 42,
  },
  {
    id: 'p7', slug: 'midnight-silk-saree', name: 'Midnight Silk Saree', category: 'sarees',
    description: 'A sleek black silk saree with a contemporary drape for cocktail evenings and receptions.',
    price: 154, compareAt: null, images: ['/images/products/saree-2.jpg'],
    sizes: ['Free Size', 'Custom Blouse'], colors: ['Black'], fabric: 'Silk',
    occasions: ['cocktail', 'festive'], madeToMeasure: true, readyToShip: true, featured: true, bestseller: false, newArrival: true, stock: 11, rating: 4.5, reviewCount: 17,
  },
  {
    id: 'p8', slug: 'sunlit-festive-saree', name: 'Sunlit Festive Saree', category: 'sarees',
    description: 'A bright outdoor saree with jewellery-ready neckline and lightweight fall.',
    price: 132, compareAt: 150, images: ['/images/products/saree-3.jpg'],
    sizes: ['Free Size'], colors: ['Festive Multi'], fabric: 'Chiffon blend',
    occasions: ['festive', 'haldi'], madeToMeasure: false, readyToShip: true, featured: false, bestseller: true, newArrival: false, stock: 20, rating: 4.4, reviewCount: 28,
  },
  {
    id: 'p9', slug: 'heritage-pair-saree', name: 'Heritage Silk Saree', category: 'sarees',
    description: 'Classic silk saree styling for pujas, weddings, and formal family gatherings.',
    price: 188, compareAt: null, images: ['/images/products/saree-4.jpg', '/images/categories/sarees.jpg'],
    sizes: ['Free Size', 'Custom Blouse'], colors: ['Heritage'], fabric: 'Art silk',
    occasions: ['wedding', 'festive'], madeToMeasure: true, readyToShip: false, featured: false, bestseller: false, newArrival: true, stock: 8, rating: 4.6, reviewCount: 11,
  },
  {
    id: 'p10', slug: 'scarlet-anarkali', name: 'Scarlet Anarkali Suit', category: 'salwar-kameez',
    description: 'Floor-sweeping scarlet anarkali with gold jewellery pairing. A reliable choice for mehendi and festive evenings.',
    price: 176, compareAt: 210, images: ['/images/products/salwar-1.jpg', '/images/categories/salwar.jpg'],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom'], colors: ['Scarlet'], fabric: 'Georgette',
    occasions: ['mehendi', 'festive', 'wedding'], madeToMeasure: true, readyToShip: false, featured: true, bestseller: true, newArrival: false, stock: 14, rating: 4.8, reviewCount: 33,
  },
  {
    id: 'p11', slug: 'meadow-yellow-suit', name: 'Meadow Yellow Salwar Suit', category: 'salwar-kameez',
    description: 'A fresh yellow salwar kameez for daytime functions, haldi, and summer celebrations.',
    price: 98, compareAt: null, images: ['/images/products/salwar-2.jpg'],
    sizes: ['S', 'M', 'L', 'XL'], colors: ['Yellow'], fabric: 'Cotton silk',
    occasions: ['haldi', 'festive'], madeToMeasure: true, readyToShip: true, featured: true, bestseller: false, newArrival: true, stock: 18, rating: 4.5, reviewCount: 19,
  },
  {
    id: 'p12', slug: 'chikankari-kurti-set', name: 'Pistachio Chikankari Kurti', category: 'salwar-kameez',
    description: 'Breathable chikankari kurti for everyday elegance, workdays, and intimate gatherings.',
    price: 74, compareAt: 89, images: ['/images/products/kurti-1.jpg'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'], colors: ['Pistachio'], fabric: 'Cotton',
    occasions: ['festive'], madeToMeasure: false, readyToShip: true, featured: false, bestseller: true, newArrival: false, stock: 24, rating: 4.6, reviewCount: 51,
  },
  {
    id: 'p13', slug: 'studio-kurta-dupatta', name: 'Studio Kurta Dupatta Set', category: 'salwar-kameez',
    description: 'A polished kurta and dupatta set with clean tailoring for dinners and festive lunches.',
    price: 112, compareAt: null, images: ['/images/products/salwar-3.jpg'],
    sizes: ['S', 'M', 'L', 'XL', 'Custom'], colors: ['Ivory Rose'], fabric: 'Chanderi blend',
    occasions: ['festive', 'engagement'], madeToMeasure: true, readyToShip: true, featured: false, bestseller: false, newArrival: true, stock: 10, rating: 4.4, reviewCount: 8,
  },
  {
    id: 'p14', slug: 'heritage-salwar-set', name: 'Heritage Courtyard Suit', category: 'salwar-kameez',
    description: 'A classic salwar kameez silhouette photographed for travel and destination celebrations.',
    price: 124, compareAt: 140, images: ['/images/products/salwar-4.jpg', '/images/categories/salwar.jpg'],
    sizes: ['S', 'M', 'L', 'XL'], colors: ['Earth'], fabric: 'Cotton blend',
    occasions: ['festive'], madeToMeasure: true, readyToShip: false, featured: false, bestseller: false, newArrival: false, stock: 7, rating: 4.3, reviewCount: 12,
  },
  {
    id: 'p15', slug: 'ivory-groom-sherwani', name: 'Ivory Groom Sherwani', category: 'sherwanis',
    description: 'Ivory sherwani with tonal embroidery, designed for the wedding ceremony and portraits.',
    price: 390, compareAt: 450, images: ['/images/hero/wedding.jpg', '/images/products/sherwani-1.jpg'],
    sizes: ['S', 'M', 'L', 'XL', 'Custom'], colors: ['Ivory'], fabric: 'Silk blend',
    occasions: ['wedding'], madeToMeasure: true, readyToShip: false, featured: true, bestseller: true, newArrival: false, stock: 6, rating: 4.9, reviewCount: 16,
  },
  {
    id: 'p16', slug: 'regal-maroon-sherwani', name: 'Regal Maroon Sherwani', category: 'sherwanis',
    description: 'Maroon sherwani with a structured collar for baraat and reception evenings.',
    price: 365, compareAt: null, images: ['/images/products/sherwani-1.jpg', '/images/categories/sherwani.jpg'],
    sizes: ['M', 'L', 'XL', 'Custom'], colors: ['Maroon'], fabric: 'Brocade',
    occasions: ['wedding', 'sangeet'], madeToMeasure: true, readyToShip: false, featured: true, bestseller: false, newArrival: true, stock: 5, rating: 4.7, reviewCount: 10,
  },
  {
    id: 'p17', slug: 'slate-pattern-sherwani', name: 'Slate Pattern Sherwani', category: 'sherwanis',
    description: 'A contemporary patterned sherwani for groomsmen and evening receptions.',
    price: 298, compareAt: 330, images: ['/images/products/sherwani-2.jpg'],
    sizes: ['S', 'M', 'L', 'XL'], colors: ['Slate'], fabric: 'Jacquard',
    occasions: ['wedding', 'cocktail'], madeToMeasure: true, readyToShip: true, featured: false, bestseller: true, newArrival: false, stock: 9, rating: 4.5, reviewCount: 13,
  },
  {
    id: 'p18', slug: 'studio-classic-sherwani', name: 'Studio Classic Sherwani', category: 'sherwanis',
    description: 'Clean classic sherwani with tailored fit options for wedding guests.',
    price: 275, compareAt: null, images: ['/images/products/sherwani-3.jpg'],
    sizes: ['S', 'M', 'L', 'XL', 'Custom'], colors: ['Classic'], fabric: 'Silk blend',
    occasions: ['wedding'], madeToMeasure: true, readyToShip: false, featured: false, bestseller: false, newArrival: true, stock: 8, rating: 4.4, reviewCount: 7,
  },
  {
    id: 'p19', slug: 'window-light-kurta', name: 'Window Light Kurta Set', category: 'kurta-pyjama',
    description: 'Easy tailored kurta set for festive days, travel, and family gatherings.',
    price: 86, compareAt: null, images: ['/images/categories/kurta.jpg', '/images/products/kurta-1.jpg'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'], colors: ['Natural'], fabric: 'Cotton silk',
    occasions: ['festive'], madeToMeasure: true, readyToShip: true, featured: true, bestseller: true, newArrival: false, stock: 22, rating: 4.6, reviewCount: 27,
  },
  {
    id: 'p20', slug: 'marigold-kurta', name: 'Marigold Festive Kurta', category: 'kurta-pyjama',
    description: 'Bright marigold kurta for haldi, mehendi, and daytime celebrations.',
    price: 72, compareAt: 84, images: ['/images/products/kurta-1.jpg'],
    sizes: ['S', 'M', 'L', 'XL'], colors: ['Marigold'], fabric: 'Cotton',
    occasions: ['haldi', 'mehendi', 'festive'], madeToMeasure: false, readyToShip: true, featured: true, bestseller: false, newArrival: true, stock: 19, rating: 4.5, reviewCount: 15,
  },
  {
    id: 'p21', slug: 'indigo-kurta', name: 'Indigo Evening Kurta', category: 'kurta-pyjama',
    description: 'Deep indigo kurta with a modern cut for dinners and festive nights.',
    price: 79, compareAt: null, images: ['/images/products/kurta-2.jpg'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'], colors: ['Indigo'], fabric: 'Linen blend',
    occasions: ['festive', 'cocktail'], madeToMeasure: true, readyToShip: true, featured: false, bestseller: true, newArrival: false, stock: 17, rating: 4.4, reviewCount: 20,
  },
  {
    id: 'p22', slug: 'kundan-jewellery-set', name: 'Kundan Necklace Set', category: 'jewellery',
    description: 'Kundan necklace and earring set with cool-tone stones for sarees and lehengas.',
    price: 128, compareAt: 150, images: ['/images/categories/jewelry.jpg', '/images/products/jewelry-1.jpg'],
    sizes: ['One Size'], colors: ['Gold Blue'], fabric: 'Kundan and alloy',
    occasions: ['wedding', 'festive'], madeToMeasure: false, readyToShip: true, featured: true, bestseller: true, newArrival: true, stock: 15, rating: 4.7, reviewCount: 24,
  },
  {
    id: 'p23', slug: 'bridal-jewellery-set', name: 'Bridal Jewellery Set', category: 'jewellery',
    description: 'Statement bridal necklace and earrings for ceremony portraits.',
    price: 186, compareAt: null, images: ['/images/products/jewelry-2.jpg', '/images/occasions/bridal.jpg'],
    sizes: ['One Size'], colors: ['Antique Gold'], fabric: 'Gold-plated brass',
    occasions: ['wedding'], madeToMeasure: false, readyToShip: true, featured: true, bestseller: false, newArrival: false, stock: 8, rating: 4.8, reviewCount: 18,
  },
  {
    id: 'p24', slug: 'pearl-gold-necklace', name: 'Pearl Gold Necklace', category: 'jewellery',
    description: 'Pearl and gold necklace that layers easily with festive and cocktail looks.',
    price: 94, compareAt: 110, images: ['/images/products/jewelry-3.jpg'],
    sizes: ['One Size'], colors: ['Gold Pearl'], fabric: 'Gold-plated alloy',
    occasions: ['festive', 'cocktail', 'engagement'], madeToMeasure: false, readyToShip: true, featured: false, bestseller: true, newArrival: true, stock: 13, rating: 4.5, reviewCount: 12,
  },
].map((product) => ({ ...product, createdAt: now, updatedAt: now, active: true }));

const content = {
  announcement: 'Festive shipping: complimentary delivery on orders over $150',
  heroSlides: [
    {
      id: 'hero-1',
      eyebrow: 'Wedding edit',
      title: 'Ceremony looks, made to move',
      subtitle: 'Lehengas, sherwanis, and jewellery for every event on the wedding calendar.',
      image: '/images/hero/wedding.jpg',
      imagePosition: 'center 22%',
      ctaLabel: 'Shop wedding',
      ctaHref: '/shop?occasion=wedding',
    },
    {
      id: 'hero-2',
      eyebrow: 'Bridal atelier',
      title: 'Heirloom colour, modern fit',
      subtitle: 'Made-to-measure bridalwear with studio finishing and worldwide delivery.',
      image: '/images/hero/bridal.jpg',
      imagePosition: 'center 18%',
      ctaLabel: 'Explore lehengas',
      ctaHref: '/shop/lehengas',
    },
    {
      id: 'hero-3',
      eyebrow: 'Festive garden',
      title: 'Celebration colour, outdoors',
      subtitle: 'Sarees, sherwanis, and coordinated wedding looks for daytime ceremonies.',
      image: '/images/hero/festive.jpg',
      imagePosition: 'center 40%',
      ctaLabel: 'Shop festive',
      ctaHref: '/shop?occasion=festive',
    },
    {
      id: 'hero-4',
      eyebrow: 'Reception light',
      title: 'Open-sky wedding dressing',
      subtitle: 'Lehengas and groomwear made for portraits, processions, and evening events.',
      image: '/images/hero/sunset.jpg',
      imagePosition: 'center bottom',
      ctaLabel: 'Shop wedding',
      ctaHref: '/shop?occasion=wedding',
    },
    {
      id: 'hero-5',
      eyebrow: 'Groom studio',
      title: 'Sherwanis with a clean line',
      subtitle: 'Tailored occasionwear for the ceremony, baraat, and reception portraits.',
      image: '/images/categories/sherwani.jpg',
      imagePosition: 'center 35%',
      ctaLabel: 'Shop sherwanis',
      ctaHref: '/shop/sherwanis',
    },
  ],
  trustBadges: [
    { id: 't1', label: 'Made to measure', detail: 'Share your fit notes at checkout' },
    { id: 't2', label: 'Ready to ship', detail: 'Select styles leave in 48 hours' },
    { id: 't3', label: 'Worldwide delivery', detail: 'Tracked shipping to 40+ countries' },
    { id: 't4', label: 'Easy exchanges', detail: 'Size support within 14 days' },
  ],
  occasions: [
    { id: 'occ-wedding', slug: 'wedding', name: 'Wedding', image: '/images/occasions/wedding.jpg' },
    { id: 'occ-engagement', slug: 'engagement', name: 'Engagement', image: '/images/products/lehenga-4.jpg' },
    { id: 'occ-haldi', slug: 'haldi', name: 'Haldi', image: '/images/products/salwar-2.jpg' },
    { id: 'occ-mehendi', slug: 'mehendi', name: 'Mehendi', image: '/images/products/salwar-1.jpg' },
    { id: 'occ-sangeet', slug: 'sangeet', name: 'Sangeet', image: '/images/categories/lehengas.jpg' },
    { id: 'occ-cocktail', slug: 'cocktail', name: 'Cocktail', image: '/images/products/saree-2.jpg' },
  ],
  about: {
    title: 'Desi clothing, tailored for real celebrations',
    body: 'SR Boutique is a contemporary ethnic-wear shop for weddings, festivals, and everyday dressing. Browse ready sizes or request made-to-measure finishing. The catalog, homepage stories, and orders are all managed from the admin studio.',
  },
  footerNote: 'SR Boutique ships worldwide. Need styling help? Write to hello@srboutique.local.',
};

const reviews = [
  { id: 'r1', productId: 'p1', name: 'Aisha R.', location: 'New Jersey', rating: 5, text: 'The mirror work caught the light all night, and the custom sizing notes were easy to send.', createdAt: now },
  { id: 'r2', productId: 'p6', name: 'Meera S.', location: 'London', rating: 5, text: 'The teal saree arrived quickly and the colour is even richer in person.', createdAt: now },
  { id: 'r3', productId: 'p15', name: 'Rohan K.', location: 'Toronto', rating: 5, text: 'The ivory sherwani fit cleanly through the shoulders after a small alteration.', createdAt: now },
];

const email = process.env.ADMIN_EMAIL || 'admin@srboutique.local';
const password = process.env.ADMIN_PASSWORD || 'Admin@123';

writeDb({
  users: [
    {
      id: 'user-admin',
      name: 'Boutique Admin',
      email,
      passwordHash: bcrypt.hashSync(password, 10),
      role: 'admin',
    },
  ],
  categories,
  products,
  content,
  orders: [],
  reviews,
});

console.log(`Seeded SR Boutique catalog with ${products.length} products.`);
console.log(`Admin login: ${email}`);
