# STRIDE API

Node.js / Express / SQLite / Prisma. See [../SETUP.md](../SETUP.md) for exact setup commands. This API serves the included frontend. Cookie sessions, hashed passwords, role checks, request validation, bounded provider search and authoritative order math are implemented. No real payments.

## Local database

SQLite is embedded: set `DATABASE_URL="file:./stride.db"`, then run `npm run db:generate`, `npm run db:migrate` and `npm run db:seed`. The migration helper opens the file and applies the tracked SQLite migration. The local file is ignored by Git. Existing PostgreSQL databases are not changed or imported.

## API reference

All routes are under /api. Use the browser's same-origin proxy in development; CLI clients can use localhost:5000. Sessions are HTTP-only cookies. Signup never permits client-selected admin roles. A guest cart is merged on login.

| Area | Endpoints |
| --- | --- |
| Health | GET /health |
| Authentication | POST /auth/signup, /auth/login, /auth/logout; GET/PATCH /auth/profile; POST /auth/refresh-token |
| Addresses | POST /auth/addresses, PATCH /auth/addresses/:id/default, DELETE /auth/addresses/:id |
| Catalog | GET /products, /products/featured, /products/category/:category, /products/:id, /categories, /brands |
| Admin catalog | POST /products; PATCH/DELETE /products/:id; PATCH /products/:id/stock |
| Reviews and Q&A | POST /products/:id/reviews, /products/:id/questions; admin PATCH /questions/:id |
| Price history | GET /products/:id/price-history |
| Wishlist | GET/PUT /wishlist |
| Cart | GET /cart, /cart/full; POST/DELETE /cart; PUT /cart/:line; PATCH /cart/:line/variant, /cart/:line/saved; DELETE /cart/all |
| Coupons | GET /coupons; POST /coupons/validate |
| Checkout | GET /payments/config; POST /payments/create-checkout-session, /payments/checkout-success; signed POST /payments/webhook (Stripe test only) |
| Orders | GET /orders, /orders/:id; POST /orders/:id/cancel |
| Admin | GET /admin/orders, /admin/analytics |
| External discovery | GET /discovery/search?q=ASUS+ROG&country=IN |

## Structure

- src/app.js: Express composition, error handler, origin/rate controls
- src/auth.js: sessions, users, profile, addresses
- src/products.js: catalog, stock, reviews, questions
- src/cart.js: cart, saved items, wishlist, coupons
- src/payments.js: order math, demo/test checkout, order ownership, analytics
- src/discovery.js: optional provider, quota, database cache
- prisma/schema.prisma and prisma/migrations: relational data model and initial migration
- prisma/seed.js and prisma/catalog.js: sample store data, optional admin
- tests: unit and database integration tests

Do not use demo credentials, plaintext secrets, provider listings as owned stock, or test payments as real payment confirmation in production.
