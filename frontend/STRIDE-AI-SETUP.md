# STRIDE AI — Universal discovery and shopping tools

This is an additive update to the original React/Vite/Zustand STRIDE frontend. The original catalog, product pages, login, cart, wishlist, admin, campaigns and checkout remain. Original demo payment/authentication behavior is NOT a production security implementation; secure the commerce backend before accepting real payments.

## Run locally (Windows, macOS, Linux)
1. Extract the ZIP into a new folder; keep your old project as a backup.
2. Open the extracted **frontend** folder in VS Code.
3. Install Node.js 22 LTS (Node 20.12+ also works for most development features).
4. Open the terminal in frontend and run:
   `npm ci`
   `npm run dev`
5. Open the URL Vite prints (usually http://localhost:5173).
6. If you have an existing commerce backend, run it as you did previously on localhost:5000. No new dependency or AI server is required for local suggestions.

## Search without an API key (free mode)
Click Discover, use the global navbar search, or click a department above the home banner.
- ASUS ROG laptop: two example product-family search suggestions (Strix and Zephyrus), no invented retailer price or stock.
- Nike shoe: actual existing STRIDE catalog records plus broader search suggestions.
- iPhone 18: no exact local result is claimed. Click Google Shopping / Amazon / Flipkart to search the exact phrase.
- Over 40 recognizable product-family suggestions across 17 departments. These are clearly labelled search suggestions; they are not products stocked by STRIDE.
- Arbitrary unrecognized terms still produce relevant marketplace search links. Without a provider, the website cannot obtain real-world merchant prices, images, exact models, availability or listing links from every online retailer.

## Enable live worldwide shopping listings (optional)
The server-side provider adapter works with SerpAPI Google Shopping results: https://serpapi.com/google-shopping-api . Create your own API key at https://serpapi.com/ and check their current pricing/quotas. This may incur charges and coverage is not universal. A key is NOT included.
1. Copy `.env.example` to `.env.local` in the frontend folder (do not commit this file).
2. Set `SERPAPI_KEY=your_real_key`.
3. Restart `npm run dev`.
4. Search a product. Live shopping listings, when returned, include provider-reported image, price, merchant, rating and a listing link where available. Google Shopping result links may lead to a shopping search or comparison page; verify the exact item, price and availability with the seller.
5. The key stays on the Vite server; do not prefix with VITE_. The API endpoint caches results for five minutes and limits requests per IP. For public deployment add authentication or stronger rate limiting/quota controls.
6. Provider errors, empty results, and unconfigured state have clear fallbacks. No fictional exact products or prices.
7. Third-party offers use external links and cannot be added to STRIDE checkout. Only products in your original catalog can be added to your own cart. To sell additional products yourself, you need real merchant inventory and fulfillment records in your commerce backend.

## New features
- **Global discover**: search any query, filter by source and budget, sort by price or rating, browse 17 departments.
- **STRIDE AI**: rule-based product discovery, local filter memory, optional live search, marketplace links, compare selection, and cost calculator.
- **Comparison matrix**: click Compare on up to four product cards (local or external), then open Compare. Compare price, rating, source, colors, sizes, materials, catalog availability and supplied specifications. Unknown values stay unknown. No conversion is attempted between external currencies. Selections stay during SPA navigation but reset on page reload.
- **Cost-per-wear / cost-per-use**: (price + lifetime care cost - resale value) / expected uses. Edit assumptions and see the result instantly. This is an estimate, not a guaranteed cost.
- **Product similarity map**: select Similar on discovery cards, use Find similar products on product details, or select a reference in Shopping Tools. Score uses department (45%), brand (15%), shared metadata terms (30%), known comparable prices (10%). It is a heuristic, not computer vision, embeddings, or ML.
- New routes: /discover, /compare, /shopping-tools. The original /shop and /category routes remain.

## Build and test
Run `npm test` (Node's built-in test runner), then `npm run build`.
To run built site with the optional live provider use `npm run serve` and visit http://localhost:4173. The standalone Node server serves the built SPA and discovery endpoint. Configure `COMMERCE_API_ORIGIN=http://localhost:5000` for the original backend proxy. Vite preview also supports the discovery endpoint for local preview.
For public hosting, deploy a Node service (not static-only hosting) and supply SERPAPI_KEY as a server environment secret. If deploying a static frontend on Vercel or another host, port server/discovery.mjs to a serverless function at /api/discovery/search and preserve your existing backend routing. Static hosting alone won't run the discovery API.

## Limitations
Live results require an actual key, provider coverage and connectivity. Unpriced suggestions only provide search links, no stock or fake prices. The assistant is rule-based, not a language model; complex questions and comparisons of unknown specs are not interpreted reliably. Regional currency conversion for STRIDE's legacy products uses its existing rates. Existing checkout, authentication and inventory are not redesigned in this update.

## Validation performed
- Production Vite build completed successfully.
- 19 automated tests passed (existing assistant tests plus discovery, exact-query no-fabrication, budget, pricing, similarity, comparison, API disabled state and mocked provider/cache).
- Chromium smoke test passed against the built Node server: desktop search, ASUS product-family results, comparing two products, calculator, similarity map, assistant search, unknown-model fallback, original product details, mobile assistant, and rendering a mocked external listing.
- A real authenticated live-provider request was not tested because no API key was supplied.
