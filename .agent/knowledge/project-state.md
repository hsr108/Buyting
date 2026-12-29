# Project state

Last updated: 2026-12-29

## What this is

An online shop project being moved from a MERN demo to PostgreSQL + Redis + MongoDB (event logs only), with a checkout that cannot oversell.

- Repo: `github.com/hsr108/Buyting`, work branch `postgres`, main branch `main`

| Folder | What it is | Local port |
|---|---|---|
| `buyting-backend` | Express 4 API, ES modules, Node 24 | 8000 |
| `buyting-frontend` | Shop: React 19, Vite, Tailwind | 5173 |
| `buyting-admin-portal` | Admin: React 19, Create React App, MUI | 3000 |

## Steps

| Step | Topic | Status |
|---|---|---|
| 0 | One repo, clean-up, Node 24 | Done |
| 1 | Docker Compose | Done |
| 2 | PostgreSQL schema, move simple parts | In progress |
| 3 | Checkout that cannot oversell | Done for cash on delivery: placing, list, cancel, admin orders. Left: saving a product in the admin portal can overwrite the stock |
| 4 | Test: 100 buyers, 10 units | Done in `tests/many-buyers.test.js`. The "before" number from a simple version is not measured |
| 5 | Idempotency key | Not started |
| 6 | Razorpay test mode | Not started |
| 7 | Search and indexes | Not started |
| 8 | Redis cache and OTPs | Not started |
| 9 | k6 load test | Not started |

Deploy is planned after Steps 0-6 and 8. Nothing is deployed now.

### Step 2 parts

| Part | What moves | Status |
|---|---|---|
| 2A-2C | Tables, Node connection | Done |
| 2D | Sign-up, login, token refresh, logout, admin check | Done |
| 2E | Profile and addresses | Done |
| 2F | Categories and products (shop and admin), search | Done |
| 2G | Cart, wishlist, reviews | Cart done. Wishlist and reviews come after the order parts |
| 2H | Admin users, dashboard, activity logs | Not started |

Since 2D, users have UUIDs. Wishlist and reviews do not work until they are moved too, because they still look for the user in MongoDB. Accounts, products and categories in MongoDB were not copied. The dashboard and the admin user list still read MongoDB (2H), and activity logs refuse UUIDs until then.

## Backend facts

- Auth: one file per action in `src/controllers/auth/`. Every login ends in `src/utils/startSession.js`. `src/db/userFields.js` is the only list of user columns sent to the apps.
- One file per action in `src/controllers/{user/profile,user/address,public/*,admin/product,admin/category}/`. Shared SQL is in `src/db/`: `findProducts.js` is the only product list query, `productFields.js` and `categoryFields.js` shape the JSON, `withTransaction.js` is for multi-step writes.
- Filters and sorting use the price after discount (`finalPaise`), the same price the customer sees.
- Routes use `isValidId` (UUID) once moved. `isValidObjectId` stays only for routes still on MongoDB.
- `src/constants/nextOrderStatuses.js` decides how an order can move. The API sends it to the admin page as `nextStatuses`.
- Deleting a product archives it. A category with an archived product cannot be deleted.
- Tests are in `buyting-backend/tests`. Run `node tests/run.js` (or `node tests/run.js cart`) from `buyting-backend`. They use their own API (port 8001) and an empty in-memory PostgreSQL (port 5434), never the real data. The API never imports the folder, so it can be deleted.
- Adminer (database web page, local only) is at `localhost:8081`, server name `postgres`.
- `src/db/placeOrder.js` is the only code that takes stock, and `src/db/returnStock.js` is the only code that puts it back.
- Waiting sign-ups and their codes stay in MongoDB (`OTP` model) until Step 8.

- Start file: `src/index.js`. Routes are mounted in `src/app.js` under `/api/v1/{auth,admin,public,user,payment}`.
- Health check: `GET /api/health`. It counts products in PostgreSQL, so it returns 500 when PostgreSQL is down.
- `src/utils/config.js` stops the app in development when a required variable is missing.
- Values set by Docker Compose win over `.env`, because `dotenv` does not replace existing variables.
- The API writes to `logs/` and `public/uploads/`, so its container user (`node`) must own `/app` and `/app/public`. Copying code with a plain `COPY . .` makes `public/` belong to root, and the API stops with `EACCES`. Use `COPY --chown=node:node . .`.
- `cacheManager.js` reads `REDIS_*`, but nothing imports it yet and `ioredis` is not installed.

## React app facts (both apps rewritten 2026-12-29)

- Same layout in both: `pages` (one per route), `components/<area>`, `components/ui` (shared parts), `hooks`, `context`, `services` (axios), `utils`, `constants`.
- `useApi(url)` loads data. `attempt(fn)` runs a write and returns `{ success, error }`. `showToast(text)` shows a message.
- Shop colours and fonts are in `buyting-frontend/src/styles/theme.css`, admin ones in `buyting-admin-portal/src/theme/`.
- Shop filters and the admin order status filter are kept in the page address, so Back and shared links work.
- Prices are in rupees. The shop adds no tax or delivery, because the API charges 0 for both.
- The shop has no card or UPI fields. Online orders are saved as "payment pending" until Step 6.
- Admin chart days are Indian days (`Asia/Kolkata`) in both the API and `fillLastSevenDays`. Keep them the same in Step 2.
- The admin portal shows "Block user" only when the API returns `isActive` as true or false (Step 2 adds it).

## Docker facts (tested 2026-12-28 in a scratch copy)

- Port 5432 on the owner's laptop is already in use, so Compose maps PostgreSQL to `localhost:5433`.
- Inside Docker the hosts are `postgres`, `redis` and `mongo`, not `localhost`.
- PostgreSQL 18 needs its volume at `/var/lib/postgresql`.
- SQL files in `buyting-backend/db` run only when the PostgreSQL volume is empty.
- MongoDB must be a replica set while the old checkout still uses MongoDB transactions.
- React apps: build them and serve the files with nginx. Their dev servers are a bad fit in Docker: Vite cannot write to `node_modules` as a non-root user, and the admin dev server used 1.6 GB of memory (12 MB with nginx).
- From the laptop, connect to Compose MongoDB with `?directConnection=true`. `?replicaSet=rs0` fails there, because the laptop cannot find the host name `mongo`.

## Known problems

- Local `.env` has no Cloudinary values, so product image upload is not expected to work.
- Blocking a user is not saved, because the admin user code still uses MongoDB (2H). Login already refuses users with `is_active = false`. Closing a user who has orders only changes their email.
- The API allows only 100 requests per 15 minutes per IP address (`apiLimiter`). One shop page sends several, so a normal visitor can be blocked.
- Saving a product in the admin portal also saves the stock number from the form, so it can undo a sale made while the form was open (Step 3).
- Nothing increases `view_count`, so "Most viewed" does not sort by real views.
- The admin order API has no search, so the page has only a status filter.
- Backend controllers are still long files with many functions. Split each one when its step rewrites it.
- Older bugs found by reading the code, with the step that fixes each:
  - Step 3: Razorpay is called inside the database transaction
  - Step 5: the server does not stop a repeated order request
  - Step 6: the shop never opens Razorpay, payment is not matched to its order, webhook signature is not checked, failed payments do not return stock
  - Step 7: search uses plain text matching (`strpos`), with no index and no ranking
  - Step 8: OTPs are stored as plain text
