# STRIDE AI - Universal Shopping

STRIDE AI is a full-stack e-commerce shopping application with an Express/Prisma API, a SQLite database, and a React/Vite storefront. It includes catalog browsing, authentication, carts, wishlists, orders, an admin dashboard, product discovery, comparisons, and optional live shopping search.

## Features

- React 18 storefront with responsive Tailwind CSS styling
- Product search, category and brand filtering, product variants, reviews, and questions
- Guest carts and wishlists with server-backed accounts
- Demo checkout and optional Stripe test-mode checkout
- Customer account, addresses, order history, and coupon support
- Admin catalog, stock, order, and analytics tools
- AI-style shopping tools, product similarity, budget filtering, and cost-per-use calculations
- Optional live Google Shopping results through SerpAPI
- Local SQLite database managed with Prisma

## Technology

| Area | Technology |
| --- | --- |
| Frontend | React 18, Vite 5, Tailwind CSS 3, Zustand, React Router |
| Backend | Node.js, Express 5 |
| Database | SQLite with Prisma 6 |
| Authentication | HTTP-only session cookies and bcrypt password hashing |
| Payments | Demo mode or Stripe test mode |
| Testing | Node.js built-in test runner |

## Project Structure

```text
STRIDE-AI-Universal-Shopping-v2/
|-- backend/
|   |-- prisma/
|   |   |-- schema.prisma
|   |   |-- migrations/
|   |   |-- seed.js
|   |-- src/
|   |   |-- index.js
|   |   |-- app.js
|   |-- tests/
|   |-- .env.example
|   `-- package.json
|-- frontend/
|   |-- src/
|   |-- server/
|   |-- public/
|   |-- .env.example
|   `-- package.json
`-- README.md
```

## Requirements

- Windows, macOS, or Linux
- Node.js 20.12 or newer
- npm 10 or newer
- Two terminal windows for development
- Optional: a SerpAPI API key for live shopping results
- Optional: Stripe test credentials for test checkout

Verify Node and npm:

```powershell
node --version
npm --version
```

## Installation

Clone or download the repository, then install dependencies in both applications:

```powershell
cd C:\path\to\STRIDE-AI-Universal-Shopping-v2\backend
npm ci

cd ..\frontend
npm ci
```

Use `npm install` instead of `npm ci` if you are changing dependencies.

## Backend Configuration

Create the backend environment file:

```powershell
cd C:\path\to\STRIDE-AI-Universal-Shopping-v2\backend
Copy-Item .env.example .env
```

For normal local development, set the required values in `backend/.env`:

```dotenv
DATABASE_URL="file:./stride.db"
PORT=5000
FRONTEND_URL=http://localhost:5173
NODE_ENV=development

ADMIN_EMAIL=admin@stride.local
ADMIN_PASSWORD=replace-with-a-password-of-at-least-12-characters

PAYMENT_MODE=demo
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

SERPAPI_KEY=
SEARCH_MONTHLY_LIMIT=250
SEARCH_CACHE_HOURS=12
```

### Environment variable guide

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | SQLite database location; use `file:./stride.db` |
| `PORT` | No | API port, defaults to `5000` |
| `FRONTEND_URL` | Yes for CORS | Allowed frontend origin |
| `NODE_ENV` | No | `development` or `production` |
| `ADMIN_EMAIL` | For seed admin | Admin account email |
| `ADMIN_PASSWORD` | For seed admin | Password of at least 12 characters |
| `PAYMENT_MODE` | No | `demo` or `stripe_test`; defaults to `demo` |
| `STRIPE_SECRET_KEY` | Stripe test only | Stripe test secret key beginning with `sk_test_` |
| `STRIPE_WEBHOOK_SECRET` | Production Stripe only | Stripe webhook signing secret |
| `SERPAPI_KEY` | No | Server-side live shopping search key |
| `SEARCH_MONTHLY_LIMIT` | No | Monthly SerpAPI request limit |
| `SEARCH_CACHE_HOURS` | No | Number of hours to cache discovery results |

Never commit `.env`, `.env.local`, or real API keys. The committed `.env.example` files are templates.

## Database Setup

Run these commands from `backend/`:

```powershell
npm run db:generate
npm run db:migrate
npm run db:seed
```

- `db:generate` generates the Prisma client.
- `db:migrate` creates or updates `backend/prisma/stride.db`.
- `db:seed` inserts the sample catalog and creates the admin account when `ADMIN_EMAIL` and `ADMIN_PASSWORD` are configured.

The SQLite database and database journals are ignored by Git.

## Run in Development

Start the backend in the first terminal:

```powershell
cd C:\path\to\STRIDE-AI-Universal-Shopping-v2\backend
npm run dev
```

The API will be available at `http://localhost:5000`. Verify it with:

```powershell
Invoke-RestMethod http://localhost:5000/api/health
```

Start the frontend in a second terminal:

```powershell
cd C:\path\to\STRIDE-AI-Universal-Shopping-v2\frontend
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`.

Vite forwards `/api` requests to `http://localhost:5000`.

## Optional Live Shopping Search

To enable live worldwide shopping results:

1. Copy `frontend/.env.example` to `frontend/.env.local`.
2. Add `SERPAPI_KEY=your_real_key` to `.env.local`, or set the key in `backend/.env` for backend discovery.
3. Restart both servers.

Never prefix this key with `VITE_`. Keep it server-side.

Without a key, discovery returns local catalog matches and provider-independent marketplace links. It does not invent live prices or stock.

## Running Tests

Run backend tests:

```powershell
cd C:\path\to\STRIDE-AI-Universal-Shopping-v2\backend
npm test
npm run test:integration
```

Run frontend tests:

```powershell
cd C:\path\to\STRIDE-AI-Universal-Shopping-v2\frontend
npm test
npm run lint
```

## Production Build

Build the frontend:

```powershell
cd C:\path\to\STRIDE-AI-Universal-Shopping-v2\frontend
npm run build
```

Serve the built frontend and discovery API:

```powershell
npm run serve
```

Open `http://localhost:4173`. Set `COMMERCE_API_ORIGIN=http://localhost:5000` when the standalone server should proxy commerce requests to the backend.

You can also run the backend directly:

```powershell
cd C:\path\to\STRIDE-AI-Universal-Shopping-v2\backend
npm start
```

For deployed Stripe test mode, set `NODE_ENV=production`, use an HTTPS `FRONTEND_URL`, set `STRIPE_SECRET_KEY`, and set `STRIPE_WEBHOOK_SECRET`.

## Useful Scripts

### Backend

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the API with file watching |
| `npm start` | Start the API once |
| `npm run db:generate` | Generate the Prisma client |
| `npm run db:migrate` | Deploy database migrations |
| `npm run db:seed` | Add sample products and an optional admin |
| `npm run db:studio` | Open Prisma Studio |
| `npm test` | Run unit tests |
| `npm run test:integration` | Run integration tests |

### Frontend

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Create `frontend/dist` |
| `npm run preview` | Preview the Vite build |
| `npm run serve` | Serve the built app and discovery endpoint |
| `npm run lint` | Run ESLint |
| `npm test` | Run frontend tests |

## Troubleshooting

### `DATABASE_URL is missing`

Copy `backend/.env.example` to `backend/.env`, then ensure `DATABASE_URL="file:./stride.db"` is set.

### Port 5000 or 5173 is already in use

Stop the process using that port or change `PORT` and the Vite proxy target in `frontend/vite.config.js`.

### Frontend cannot reach the API

- Confirm the backend is running.
- Check `http://localhost:5000/api/health`.
- Confirm `FRONTEND_URL=http://localhost:5173`.
- Start the frontend from `frontend/` so Vite loads the correct configuration.

### Admin login is unavailable

Set `ADMIN_EMAIL` and a password of at least 12 characters in `backend/.env`, then rerun `npm run db:seed`.

### Live search is not returning results

- Verify `SERPAPI_KEY` is set in a server-side environment file.
- Restart Vite or the standalone server after changing environment variables.
- Confirm your provider quota and network access.

## Security and Demo Limitations

This repository is suitable for local development and demonstrations. Before production use, review cookie configuration, host binding, HTTPS, secrets, rate limiting, database backups, payment webhooks, provider quotas, authentication, and inventory/fulfillment integrations. Demo orders and optional Stripe test payments must not be treated as real payment confirmation.
