# SR Boutique

A modern, mobile-responsive desi clothing store with a React storefront and an Express admin API. The layout is inspired by large Indian ethnic-wear shops, with original branding, copy, and freely licensed photography.

## Features

- Storefront: home, category shopping, search, product pages, wishlist, cart, and checkout
- Admin control: products, categories, homepage content, and orders
- JSON-backed catalog so the shop can run without a separate database server

## Quick start

```bash
npm install
npm run install:all
npm run seed
npm run dev
```

- Storefront: http://localhost:5173
- API: http://localhost:4000
- Admin: http://localhost:5173/admin

Default admin login:

- Email: `admin@srboutique.local`
- Password: `Admin@123`

Change these in `server/.env` before any public deployment.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run Express and Vite together |
| `npm run build` | Build the React app |
| `npm start` | Serve API and the production build |
| `npm run seed` | Reset catalog, content, and admin user |

## Photography

Product and lifestyle photos are from [Pexels](https://www.pexels.com/) and are used under the Pexels license. They are not copied from CBazaar.
