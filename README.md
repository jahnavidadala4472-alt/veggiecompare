# VeggieCompare

**VeggieCompare** is a mobile-first web application that helps customers compare daily vegetable prices across local neighborhood shops, inspect shop details and 7-day price trends, and get an AI-powered shopping recommendation backed by **IBM watsonx.ai** (Granite). Available in **English** and **Telugu (తెలుగు)**.

---

## Features

- **Bilingual UI (English / తెలుగు)**: Navbar toggle saved in `localStorage`, with all vegetable names displayed in both languages.
- **Area-Aware Price Comparison**: Compare per-kg prices and custom quantities across local shops in *Gandhi Nagar*, *Market Road*, and *Railway Station Area*, with list view and interactive **Leaflet** map view.
- **Smart Basket Recommendation Engine (`src/utils/recommend.js`)**: Weighted scoring across price (~50%), distance (~30%), rating (~20%), and freshness, plus automatic 2-shop split analysis (only recommended when savings exceed an extra ₹15 travel cost).
- **IBM watsonx.ai Natural-Language Summary (`server/watsonx.js`)**: Generates a concise 2–3 sentence explanation in English or Telugu using only verified numbers, with IAM token caching and automatic template fallback.
- **Shop Details & 7-Day Price Charts**: **Chart.js** line charts, direct Call (`tel:`), WhatsApp (`https://wa.me/`), Google Maps links, and customer reviews.
- **Shop Owner Dashboard & Shop Registration**: Mock owner sign-in, one-tap price updates, add/edit/delete vegetables, and interactive map pin shop registration.

---

## Project Structure

```text
├── public/
│   └── images/
│       ├── vegetables/       # Placeholder vegetable SVGs (replace with real photos here)
│       └── shops/            # Placeholder shop SVGs (replace with real photos here)
├── server/
│   ├── .env.example          # Backend environment template
│   ├── index.js              # Express API server (/api/summary, /api/health)
│   ├── package.json          # Backend dependencies
│   └── watsonx.js            # IBM Cloud IAM token cache + watsonx.ai Granite call + fallback
├── src/
│   ├── components/           # 18 reusable UI components (Navbar, PriceTable, MapView, etc.)
│   ├── context/              # AppContext (language, area, basket, shops, toast)
│   ├── data/                 # Mock data: vegetables.js, shops.js, priceHistory.js
│   ├── i18n/                 # translations.js (English & Telugu)
│   ├── pages/                # Home, Vegetables, Compare, ShopDetails, OwnerDashboard, RegisterShop, About
│   ├── services/             # aiService.js (calls Express /api/summary)
│   ├── utils/                # distance.js, recommend.js, recommend.test.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example              # Frontend VITE_API_URL template
├── .gitignore
├── index.html
├── package.json
└── vite.config.js
```

---

## Setup and Run Steps

### 1. Install Dependencies

From the project root:

```bash
npm install
```

*(Optional, if running backend standalone from `server/`)*:

```bash
cd server && npm install && cd ..
```

### 2. Configure Environment Variables

Copy the example environment file for the backend:

```bash
cp server/.env.example server/.env
```

Edit `server/.env` and add your IBM watsonx.ai credentials (if left blank or as placeholders, the backend automatically uses the built-in template fallback so the app works immediately):

```env
PORT=3001
WATSONX_API_KEY=your_ibm_cloud_api_key_here
WATSONX_PROJECT_ID=your_watsonx_project_id_here
WATSONX_URL=https://us-south.ml.cloud.ibm.com
WATSONX_MODEL_ID=ibm/granite-3-8b-instruct
```

> **Security Note:** Never put `WATSONX_API_KEY` or `WATSONX_PROJECT_ID` in frontend code or `VITE_` variables. Only `VITE_API_URL` (defaulting to `http://localhost:3001`) is used by the frontend.

### 3. Run the Backend (Express + IBM watsonx.ai)

```bash
node server/index.js
```

The backend runs on `http://localhost:3001`.

### 4. Run the Frontend (React + Vite)

In a second terminal:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

### 5. Run Unit Tests

```bash
npm test
```

---

## How to Get IBM watsonx.ai Credentials

1. Log in to **IBM Cloud** (`https://cloud.ibm.com`) and create a **watsonx.ai** / **Watson Machine Learning** service instance in a supported region (for example, `us-south`).
2. Create an **IBM Cloud API Key** under **Manage → Access (IAM) → API keys** → set this as `WATSONX_API_KEY`.
3. Open **IBM watsonx.ai** (`https://dataplatform.cloud.ibm.com`), create or open a **Project**, and associate your Watson Machine Learning service instance under **Manage → Services & integrations**.
4. Copy the **Project ID** from **Manage → General** in your project → set this as `WATSONX_PROJECT_ID`.
5. Set `WATSONX_URL` to your region endpoint (e.g., `https://us-south.ml.cloud.ibm.com`) and `WATSONX_MODEL_ID` to `ibm/granite-3-8b-instruct`.

---

## Replacing Placeholder Images

Placeholder SVG illustrations live in:
- `public/images/vegetables/` (`tomato.svg`, `onion.svg`, `potato.svg`, etc.)
- `public/images/shops/` (`shop-1.svg` through `shop-8.svg`)

To use real photographs, place `.jpg` or `.webp` files in those folders and update the `image` paths in `src/data/vegetables.js` and `src/data/shops.js`.

---

## Replacing Mock Data with a Real API

All mock datasets live in `src/data/`:
- `src/data/vegetables.js` — Vegetable catalog (`VEGETABLES`, `CATEGORIES`, `AREAS`)
- `src/data/shops.js` — Shop profiles, coordinates, and daily prices (`SHOPS`)
- `src/data/priceHistory.js` — 7-day price series (`PRICE_HISTORY`)

To connect a real backend database:
1. Expose REST endpoints (e.g., `GET /api/shops`, `GET /api/vegetables`, `PATCH /api/shops/:id/prices`) on the Express server.
2. Fetch them inside `src/context/AppContext.jsx` on mount via `useEffect`, replacing the initial `SHOPS` / `VEGETABLES` state values.
3. Forward owner dashboard mutations (`updateShopVegetablePrice`, `addShopVegetable`, `deleteShopVegetable`, `registerNewShop`) to your API endpoints.

---

## How the Recommendation Engine Works

`src/utils/recommend.js` scores every shop that stocks all items in the user's basket:
1. **Distance Calculation**: Computes Haversine distance (km) from the selected area center to each shop.
2. **Weighted Scoring**: Normalizes total basket cost, distance, customer rating, and freshness (`minutesAgo`) across candidate shops. Base weights are **50% price / 30% distance / 20% rating**, dynamically adjusted by the user's selected priority:
   - `cheapest`: 65% price, 20% distance, 15% rating
   - `nearest`: 25% price, 60% distance, 15% rating
   - `best_rated`: 30% price, 20% distance, 50% rating
   - `freshest`: 35% price, 20% distance, 15% rating, 30% freshness
3. **2-Shop Split Check**: Evaluates pairs of shops where each item is bought at whichever shop is cheaper, adds a **₹15** extra-shop travel penalty, and recommends the split **only** if `splitItemsCost + 15 < bestSingleShop.totalCost`.
4. **Savings**: Compares the recommended total against the most expensive full-basket shop in the area.

---

## How the IBM watsonx.ai Summary & Fallback Work

1. `POST /api/summary` sends the computed recommendation result and requested language (`en` or `te`) to `server/watsonx.js`.
2. `server/watsonx.js` exchanges `WATSONX_API_KEY` for an IBM Cloud IAM bearer token and caches it in memory until 60 seconds before expiry.
3. It prompts `WATSONX_MODEL_ID` (`ibm/granite-3-8b-instruct`) to write a 2–3 sentence summary using **only** the provided shop names, prices, distances, and savings.
4. If credentials are missing/placeholder, the request times out (10s limit), or the IBM API returns an error, `buildFallbackSummary()` immediately generates an accurate localized template summary in English or Telugu so the UI always remains responsive.

---

## Deployment (GitHub + Render + Vercel)

Deployment config files ([render.yaml](render.yaml) and [vercel.json](vercel.json)) are already included in the repo:

1. **Push to GitHub**
   ```bash
   git remote add origin https://github.com/<your-username>/veggiecompare.git
   git push -u origin main
   ```
2. **Deploy the Backend on Render**
   - Go to [render.com](https://render.com) → **New +** → **Blueprint** (or **Web Service**).
   - Connect your GitHub repo (Render automatically detects `render.yaml` with `rootDir: server`, `healthCheckPath: /api/health`).
   - Add optional `WATSONX_API_KEY` and `WATSONX_PROJECT_ID` in Render's Environment tab (or leave blank to use the built-in English/Telugu summary fallback).
   - Copy your deployed backend URL (e.g., `https://veggiecompare-api.onrender.com`).
3. **Deploy the Frontend on Vercel**
   - Go to [vercel.com](https://vercel.com) → **Add New Project** → import the same GitHub repo.
   - Framework Preset: **Vite** (`npm run build`, output `dist`).
   - Add Environment Variable: `VITE_API_URL` = `https://veggiecompare-api.onrender.com` (no trailing slash).
   - Click **Deploy**. (`vercel.json` handles SPA routing so refreshing `/vegetables`, `/compare/tomato`, or `/owner` works cleanly.)
   - Optional: back in Render, set `CORS_ORIGIN` to your Vercel URL (e.g., `https://veggiecompare.vercel.app`).

