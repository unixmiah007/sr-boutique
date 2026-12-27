import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { v4 as uuid } from 'uuid';
import { readDb, updateDb, DB_PATH } from './store.js';
import { requireAdmin, signToken } from './middleware/auth.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 4000;
const uploadsDir = path.join(__dirname, '..', 'uploads');
const imagesDir = path.join(__dirname, '..', '..', 'client', 'public', 'images');
const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');

fs.mkdirSync(uploadsDir, { recursive: true });

if (!fs.existsSync(DB_PATH)) {
  await import('./seed.js');
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    cb(null, `${Date.now()}-${uuid()}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 6 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      cb(new Error('Only image uploads are allowed'));
      return;
    }
    cb(null, true);
  },
});

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(uploadsDir));
app.use('/images', express.static(imagesDir));

function publicProduct(product) {
  return product;
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const db = readDb();
  const user = db.users.find((item) => item.email.toLowerCase() === String(email || '').toLowerCase());
  if (!user || !bcrypt.compareSync(String(password || ''), user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  res.json({
    token: signToken(user),
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

app.get('/api/content', (_req, res) => {
  res.json(readDb().content);
});

app.get('/api/categories', (_req, res) => {
  const categories = [...readDb().categories].sort((a, b) => a.sortOrder - b.sortOrder);
  res.json(categories);
});

app.get('/api/products', (req, res) => {
  const { category, occasion, q, featured, bestseller, newArrival, sort } = req.query;
  let products = readDb().products.filter((item) => item.active !== false);

  if (category) products = products.filter((item) => item.category === category);
  if (occasion) products = products.filter((item) => (item.occasions || []).includes(occasion));
  if (featured === 'true') products = products.filter((item) => item.featured);
  if (bestseller === 'true') products = products.filter((item) => item.bestseller);
  if (newArrival === 'true') products = products.filter((item) => item.newArrival);
  if (q) {
    const query = String(q).toLowerCase();
    products = products.filter((item) =>
      [item.name, item.description, item.category, item.fabric, ...(item.colors || [])]
        .join(' ')
        .toLowerCase()
        .includes(query)
    );
  }

  if (sort === 'price-asc') products.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') products.sort((a, b) => b.price - a.price);
  else if (sort === 'rating') products.sort((a, b) => b.rating - a.rating);
  else products.sort((a, b) => Number(b.featured) - Number(a.featured));

  res.json(products.map(publicProduct));
});

app.get('/api/products/:slug', (req, res) => {
  const db = readDb();
  const product = db.products.find((item) => item.slug === req.params.slug && item.active !== false);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const related = db.products
    .filter((item) => item.category === product.category && item.id !== product.id && item.active !== false)
    .slice(0, 4);
  const reviews = db.reviews.filter((item) => item.productId === product.id);
  res.json({ product, related, reviews });
});

app.post('/api/orders', (req, res) => {
  const { customer, items, notes } = req.body || {};
  if (!customer?.name || !customer?.email || !customer?.address || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Name, email, address, and cart items are required' });
  }

  const order = updateDb((db) => {
    const lineItems = items.map((item) => {
      const product = db.products.find((entry) => entry.id === item.productId);
      if (!product) {
        throw new Error('One or more products are no longer available');
      }
      const quantity = Math.max(1, Number(item.quantity) || 1);
      return {
        productId: product.id,
        name: product.name,
        image: product.images?.[0] || '',
        price: product.price,
        quantity,
        size: item.size || '',
        color: item.color || '',
      };
    });

    const subtotal = lineItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal >= 150 ? 0 : 18;
    const created = {
      id: uuid(),
      number: `SR${Date.now().toString().slice(-8)}`,
      customer,
      notes: notes || '',
      items: lineItems,
      subtotal,
      shipping,
      total: subtotal + shipping,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    db.orders.unshift(created);
    return created;
  });

  res.status(201).json(order);
});

app.get('/api/orders/:number', (req, res) => {
  const order = readDb().orders.find((item) => item.number === req.params.number);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

app.get('/api/admin/stats', requireAdmin, (_req, res) => {
  const db = readDb();
  const revenue = db.orders.reduce((sum, order) => sum + (order.total || 0), 0);
  res.json({
    products: db.products.length,
    categories: db.categories.length,
    orders: db.orders.length,
    pendingOrders: db.orders.filter((order) => order.status === 'pending').length,
    revenue,
  });
});

app.get('/api/admin/products', requireAdmin, (_req, res) => {
  res.json(readDb().products);
});

app.post('/api/admin/products', requireAdmin, (req, res) => {
  const body = req.body || {};
  if (!body.name || !body.category || body.price == null) {
    return res.status(400).json({ error: 'Name, category, and price are required' });
  }
  const product = updateDb((db) => {
    const slug =
      body.slug ||
      String(body.name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    const created = {
      id: uuid(),
      slug,
      name: body.name,
      category: body.category,
      description: body.description || '',
      price: Number(body.price),
      compareAt: body.compareAt ? Number(body.compareAt) : null,
      images: body.images?.length ? body.images : ['/images/categories/sarees.jpg'],
      sizes: body.sizes?.length ? body.sizes : ['S', 'M', 'L'],
      colors: body.colors?.length ? body.colors : ['Default'],
      fabric: body.fabric || '',
      occasions: body.occasions || [],
      madeToMeasure: Boolean(body.madeToMeasure),
      readyToShip: Boolean(body.readyToShip),
      featured: Boolean(body.featured),
      bestseller: Boolean(body.bestseller),
      newArrival: Boolean(body.newArrival),
      stock: Number(body.stock || 0),
      rating: Number(body.rating || 5),
      reviewCount: Number(body.reviewCount || 0),
      active: body.active !== false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.products.unshift(created);
    return created;
  });
  res.status(201).json(product);
});

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const updated = updateDb((db) => {
    const index = db.products.findIndex((item) => item.id === req.params.id);
    if (index === -1) return null;
    db.products[index] = {
      ...db.products[index],
      ...req.body,
      id: db.products[index].id,
      price: Number(req.body.price ?? db.products[index].price),
      compareAt: req.body.compareAt === '' || req.body.compareAt == null ? null : Number(req.body.compareAt),
      stock: Number(req.body.stock ?? db.products[index].stock),
      updatedAt: new Date().toISOString(),
    };
    return db.products[index];
  });
  if (!updated) return res.status(404).json({ error: 'Product not found' });
  res.json(updated);
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  const removed = updateDb((db) => {
    const before = db.products.length;
    db.products = db.products.filter((item) => item.id !== req.params.id);
    return before !== db.products.length;
  });
  if (!removed) return res.status(404).json({ error: 'Product not found' });
  res.json({ ok: true });
});

app.get('/api/admin/categories', requireAdmin, (_req, res) => {
  res.json(readDb().categories);
});

app.post('/api/admin/categories', requireAdmin, (req, res) => {
  const body = req.body || {};
  if (!body.name) return res.status(400).json({ error: 'Name is required' });
  const category = updateDb((db) => {
    const created = {
      id: uuid(),
      slug:
        body.slug ||
        String(body.name)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, ''),
      name: body.name,
      description: body.description || '',
      image: body.image || '/images/categories/sarees.jpg',
      featured: body.featured !== false,
      sortOrder: Number(body.sortOrder || db.categories.length + 1),
    };
    db.categories.push(created);
    return created;
  });
  res.status(201).json(category);
});

app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const updated = updateDb((db) => {
    const index = db.categories.findIndex((item) => item.id === req.params.id);
    if (index === -1) return null;
    db.categories[index] = { ...db.categories[index], ...req.body, id: db.categories[index].id };
    return db.categories[index];
  });
  if (!updated) return res.status(404).json({ error: 'Category not found' });
  res.json(updated);
});

app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const removed = updateDb((db) => {
    const before = db.categories.length;
    db.categories = db.categories.filter((item) => item.id !== req.params.id);
    return before !== db.categories.length;
  });
  if (!removed) return res.status(404).json({ error: 'Category not found' });
  res.json({ ok: true });
});

app.put('/api/admin/content', requireAdmin, (req, res) => {
  const content = updateDb((db) => {
    db.content = { ...db.content, ...req.body };
    return db.content;
  });
  res.json(content);
});

app.get('/api/admin/orders', requireAdmin, (_req, res) => {
  res.json(readDb().orders);
});

app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
  const updated = updateDb((db) => {
    const order = db.orders.find((item) => item.id === req.params.id);
    if (!order) return null;
    if (req.body.status) order.status = req.body.status;
    return order;
  });
  if (!updated) return res.status(404).json({ error: 'Order not found' });
  res.json(updated);
});

app.post('/api/admin/uploads', requireAdmin, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Image file is required' });
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});

app.use((err, _req, res, _next) => {
  res.status(400).json({ error: err.message || 'Request failed' });
});

if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`SR Boutique API running on http://localhost:${PORT}`);
});
