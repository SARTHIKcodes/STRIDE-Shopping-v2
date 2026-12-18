# STRIDE MERN Ecommerce Frontend

STRIDE is a responsive ecommerce storefront built with React and Vite. It includes a product catalog, country-specific pricing, cart and wishlist flows, account settings, checkout success/cancel pages, and an admin dashboard for banners, products, analytics, and A/B tests.

The project is a full MERN application:

- **Frontend:** React 18, Vite 5, Tailwind CSS 3
- **State management:** Zustand
- **Routing:** React Router DOM 6
- **API client:** Axios
- **Backend:** Express/Node.js
- **Database:** MongoDB/Mongoose
- **Additional services:** Redis, Cloudinary, and Stripe

## Screenshot

![STRIDE storefront](./public/screenshot-for-readme.png)

## Features

- Searchable and filterable product catalog
- Pagination and infinite-scroll catalog modes
- Product variants, color and size selection, stock indicators, reviews, and Q&A
- Local and API-backed cart operations
- Saved-for-later items and wishlist collections
- Country/currency switching for India, United States, United Kingdom, and Germany
- Customer account, addresses, loyalty points, preferences, MFA-style demo, privacy settings, and data export
- Stripe checkout integration with success and cancellation routes
- Admin banner management and A/B test analytics
- Product creation, editing, deletion, and featured-product controls
- Responsive navigation and accessible skip-to-content behavior
- Route-level lazy loading and lazy-rendered homepage sections

## What Happens When the App Runs

1. `src/main.jsx` mounts React, wraps the application in `BrowserRouter`, and imports the global Tailwind/CSS stylesheet.
2. `src/App.jsx` creates the route table and shared layout. It also checks the user session and reloads cart data.
3. Zustand stores initialize data from `localStorage` or from seed data in `src/data/catalog.js`.
4. Components call `src/lib/axios.js`, which sends API requests to `http://localhost:5000/api` during local development.
5. Vite proxies `/api` requests to `http://localhost:5000` through `vite.config.js`.
6. If an API request fails, many stores deliberately fall back to local seed or localStorage data. The app remains usable in demo/offline mode, but it is not a persistent server-side account or database system in that mode.

## Project Structure

```text
mern-ecommerce/
├── backend/                 # Express API, controllers, routes, models, and integrations
├── frontend/
│   ├── public/              # Static images and readme screenshot
│   ├── src/
│   │   ├── components/      # Reusable UI sections and widgets
│   │   ├── data/catalog.js  # Seed categories and product definitions
│   │   ├── lib/             # Axios and country/currency helpers
│   │   ├── pages/           # Route-level pages
│   │   ├── stores/          # Zustand application state
│   │   ├── App.jsx          # Route table and shared layout
│   │   ├── index.css        # Tailwind layers and global styles
│   │   └── main.jsx         # React entry point
│   ├── index.html           # Vite HTML entry
│   ├── package.json         # Frontend dependencies and scripts
│   ├── vite.config.js       # React plugin and API proxy
│   ├── tailwind.config.js   # Brand colors and font families
│   └── postcss.config.js    # Tailwind/PostCSS processing
└── package.json             # Backend dependencies and root scripts
```

### Frontend Entry and Configuration

| File | Purpose |
| --- | --- |
| `index.html` | Vite HTML shell containing the `#root` mount element |
| `src/main.jsx` | Starts React and installs `BrowserRouter` |
| `src/App.jsx` | Defines all routes, authentication guard behavior, shared navbar/footer, cart drawer, and toast provider |
| `src/index.css` | Loads Tailwind and defines global fonts, colors, focus styles, and utilities |
| `vite.config.js` | Enables React and proxies `/api` to port `5000` |
| `tailwind.config.js` | Registers custom STRIDE brand colors and display/sans font stacks |
| `postcss.config.js` | Registers Tailwind CSS and Autoprefixer |
| `eslint.config.js` | Configures JavaScript/React linting |
| `package.json` | Defines frontend dependencies and npm scripts |

### Routes

| URL | Page | Behavior |
| --- | --- | --- |
| `/` | `HomePage.jsx` | Campaign banners, personalization, categories, featured products, and flash sale |
| `/shop` | `CatalogPage.jsx` | Search, sorting, filters, pagination, and infinite scroll |
| `/category/:category` | `CatalogPage.jsx` | Filters the catalog by URL category |
| `/product/:id` | `ProductDetailPage.jsx` | Product media, variants, stock, delivery, reviews, Q&A, and recommendations |
| `/cart` | `CartPage.jsx` | Cart totals, coupons, loyalty redemption, and checkout |
| `/wishlist` | `WishlistPage.jsx` | Saved products and collections |
| `/account` | `AccountPage.jsx` | Protected customer account settings |
| `/login` | `LoginPage.jsx` | Login, MFA demo, social demo, and quick customer/admin demo access |
| `/signup` | `SignUpPage.jsx` | Account creation |
| `/secret-dashboard` | `AdminPage.jsx` | Protected admin banner, product, inventory, and analytics tools |
| `/purchase-success` | `PurchaseSuccessPage.jsx` | Stripe success confirmation |
| `/purchase-cancel` | `PurchaseCancelPage.jsx` | Checkout cancellation confirmation |

The account and admin routes require matching user state. Use the demo login buttons on `/login` for immediate customer or admin access.

### Components

- `Navbar.jsx` and `Footer.jsx`: global navigation, search, country/currency selection, notifications, and logout/account controls.
- `CartDrawer.jsx`, `CartItem.jsx`, and `OrderSummary.jsx`: cart preview and checkout calculations.
- `ProductCard.jsx`, `FeaturedProducts.jsx`, and `PeopleAlsoBought.jsx`: product merchandising grids/cards.
- `QuickViewModal.jsx`: fast product preview without opening the detail page.
- `ProductMediaViewer.jsx` and `LazyImage.jsx`: product media, image fallback, and lazy loading.
- `SizeGuideModal.jsx`: size-selection guidance.
- `CreateProductForm.jsx` and `ProductsList.jsx`: admin product creation and inventory management.
- `BannerManagerTab.jsx`: dynamic banner CRUD and targeting controls.
- `AnalyticsTab.jsx`: A/B variant metrics and sales analytics.
- `CountdownTimer.jsx`: campaign and sale countdown.
- `LazySection.jsx`, `LoadingSpinner.jsx`, and `GiftCouponCard.jsx`: deferred rendering, loading UI, and coupon presentation.

### State and Data

| File | State and behavior |
| --- | --- |
| `src/stores/useUserStore.js` | User session, demo login, local account database, profile, addresses, MFA, preferences, privacy, loyalty, and logout |
| `src/stores/useCartStore.js` | Cart variants, quantity, stock limits, saved items, totals, coupons, loyalty redemption, and cross-tab/cart synchronization |
| `src/stores/useProductStore.js` | Catalog loading, product CRUD, reviews, and questions |
| `src/stores/useWishlistStore.js` | Wishlist items, collections, alerts, and localStorage persistence |
| `src/stores/useStorefrontStore.js` | Country, banners, A/B metrics, viewed products/categories/brands, and notifications |
| `src/data/catalog.js` | Category definitions and rich seed product data |
| `src/lib/currency.js` | Country, currency, tax, shipping, postal-code, and price-conversion settings |
| `src/lib/axios.js` | Shared Axios base URL and credential cookie configuration |

State such as accounts, cart, wishlist, banners, products, and preferences is stored in browser `localStorage` when server access is unavailable or for the demo experience.

### Public Folder

`public/` contains static assets referenced by absolute paths such as `/shoes.jpg`, `/jackets.jpg`, `/jeans.jpg`, `/tshirts.jpg`, `/suits.jpg`, `/bags.jpg`, and `/glasses.png`. `public/screenshot-for-readme.png` is used as the README preview.

## Prerequisites

Install these tools before running the project:

1. **Node.js 18.17 or newer** (Node.js 20 LTS is recommended)
2. **npm** (included with Node.js)
3. **MongoDB** - MongoDB Atlas or a local MongoDB server
4. Optional: an Upstash Redis database
5. Optional: Cloudinary credentials
6. Optional: a Stripe account and secret key
7. **Git** for cloning the repository

Check installations:

```powershell
node --version
npm --version
git --version
```

## Installation

From the repository root:

```powershell
cd C:\sarthik\github\mern-ecommerce
npm install
npm install --prefix frontend
```

The first command installs backend packages from the root `package.json`. The second installs frontend packages from `frontend/package.json`.

To install and build with the repository's production script:

```powershell
npm run build
```

This installs root/frontend dependencies and creates `frontend/dist`.

## Backend Environment Variables

Create a `.env` file in the repository root. The server loads it using `dotenv`.

```dotenv
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>/<database>?retryWrites=true

ACCESS_TOKEN_SECRET=replace-with-a-long-random-secret
REFRESH_TOKEN_SECRET=replace-with-a-different-long-random-secret

UPSTASH_REDIS_URL=redis://default:<password>@<host>:<port>

CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
CLIENT_URL=http://localhost:5173
```

Do not commit the real `.env` file or credentials. `.env` is ignored by Git.

- `MONGO_URI` is required for normal backend startup.
- `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET` are required for real login/refresh cookies.
- `UPSTASH_REDIS_URL` is used by the Redis integration.
- Cloudinary variables are used for image uploads.
- `STRIPE_SECRET_KEY` is used for checkout sessions.
- `CLIENT_URL` tells the backend where to redirect after Stripe checkout.
- `PORT` defaults to `5000`.
- `NODE_ENV=production` makes Express serve `frontend/dist`.

## Running the Project

### Recommended: Full MERN Application

Terminal 1 - start the backend:

```powershell
cd C:\sarthik\github\mern-ecommerce
npm run dev
```

The backend is available at `http://localhost:5000`.

Terminal 2 - start the frontend:

```powershell
cd C:\sarthik\github\mern-ecommerce\frontend
npm run dev
```

Open `http://localhost:5173`. Vite prints the final URL in the terminal and watches files for hot reload.

You can also start only the backend once:

```powershell
npm start
```

### Frontend Demo Mode

The frontend can also be installed and opened without a running backend:

```powershell
cd C:\sarthik\github\mern-ecommerce\frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Seed catalog, cart, wishlist, account, banner, and preference features will use local seed data/localStorage. API-backed operations will fail silently and use demo fallbacks.

### Demo Accounts

Open `/login` and use:

- **Demo Customer** - creates and selects a demo customer profile.
- **Demo Admin** - creates and selects an admin profile and opens `/secret-dashboard`.

You can also use the Google or Apple demo buttons. These are local UI demonstrations, not real OAuth integrations.

MFA demo code: enter any six-digit code, for example `123456`.

### Production Build

Build from the repository root:

```powershell
cd C:\sarthik\github\mern-ecommerce
npm run build
```

Run the complete production app:

```powershell
$env:NODE_ENV="production"
npm start
```

Open `http://localhost:5000`. In production, Express serves `frontend/dist` and the `/api` routes.

Preview the frontend build independently:

```powershell
cd C:\sarthik\github\mern-ecommerce\frontend
npm run preview
```

## Frontend Scripts

Run these from `frontend/`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite with hot module replacement |
| `npm run build` | Create a production bundle in `frontend/dist` |
| `npm run preview` | Serve the existing production bundle locally |
| `npm run lint` | Run ESLint across the frontend |

Run these from the repository root:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Express backend with Nodemon |
| `npm start` | Start the Express backend once |
| `npm run build` | Install dependencies and build the frontend |

## Main Packages

| Package | Role |
| --- | --- |
| `react` / `react-dom` | UI components and browser rendering |
| `vite` / `@vitejs/plugin-react` | Development server, build, and React fast refresh |
| `tailwindcss` / `postcss` / `autoprefixer` | Styling pipeline |
| `react-router-dom` | Client-side routing |
| `zustand` | Local application state |
| `axios` | Backend HTTP requests |
| `lucide-react` | Icons |
| `framer-motion` | Animations |
| `recharts` | Admin analytics charts |
| `react-hot-toast` | User notifications |
| `react-confetti` | Checkout celebration |
| `@stripe/stripe-js` | Stripe browser integration support |

## Local Browser Data

The frontend uses these major `localStorage` keys:

| Key | Data |
| --- | --- |
| `stride_cart_v1` | Current cart |
| `stride_saved_later_v1` | Saved-for-later items |
| `stride_wishlist_v1` | Wishlist and collections |
| `stride_products_v1` | Frontend-created/merged product catalog |
| `stride_storefront_v1` | Country, banners, A/B metrics, activity, and notifications |
| `stride_user_account_v1` | Current demo/session user |
| `stride_accounts_db_v1` | Demo account database |

To reset the demo completely, open browser DevTools, choose **Application > Local Storage**, and remove the keys beginning with `stride_`. Then refresh the page.

## API Integration

In development, `src/lib/axios.js` uses `http://localhost:5000/api`. In production, it uses relative `/api` URLs.

The backend exposes route groups under:

- `/api/auth`
- `/api/products`
- `/api/cart`
- `/api/coupons`
- `/api/payments`
- `/api/analytics`

With credentials enabled, Axios can send authentication cookies returned by the backend.

## Troubleshooting

### `ECONNREFUSED 127.0.0.1:5000`

Start the backend from the repository root:

```powershell
npm run dev
```

Confirm that `PORT=5000` is not overridden and that MongoDB is available.

### MongoDB connection fails

Verify `MONGO_URI`, database credentials, network access in MongoDB Atlas, and that the database name is valid.

### Vite is running on a different port

The default is `5173`. If it is occupied, use the URL printed by Vite. For Stripe redirects, set `CLIENT_URL` to the exact frontend URL.

### The page still shows old demo data

Clear the `stride_*` keys from browser `localStorage`, then reload the page.

### Admin route redirects to login

Use **Demo Admin** on `/login`, or sign in with a real backend user whose `role` is `admin`.

### Port 5000 or 5173 is already in use

Stop the existing process, or change `PORT` in the backend `.env` and keep `vite.config.js`/Axios aligned to the selected backend port.
