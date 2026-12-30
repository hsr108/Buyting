# Buyting

An online shop with a customer website, an admin portal and an API. It started as my MERN project. I rebuilt it so that orders, stock and payments stay correct when many people buy at the same time.

## What it does

- **Customers** search products, fill a bag, order with cash on delivery or online payment, cancel orders, and write reviews.
- **Admins** manage products, stock, orders and users, and see sales on a dashboard.
- **Payments** use Razorpay. An order is confirmed only after its signature is checked. Cancelled paid orders are refunded, and unpaid orders are cancelled after 15 minutes.

## How it fits together

```mermaid
graph LR
    Shop[Shop: React, Vite] --> API[API: Node, Express]
    Admin[Admin portal: React, MUI] --> API
    API --> PG[(PostgreSQL)]
    API --> Redis[(Redis)]
    API --> Mongo[(MongoDB)]
    API --> Razorpay
```

| Database | What it keeps | Why |
|---|---|---|
| **PostgreSQL** | Users, products, bags, orders, reviews | Transactions keep orders and stock correct |
| **Redis** | Product lists for 60 seconds, sign-up codes | Fast, and old data deletes itself |
| **MongoDB** | Logs of views and searches | Logs have different shapes. The shop still sells when MongoDB is off |

## Problems I solved

| Problem | Solution | Result |
|---|---|---|
| Two people buy the last item | Check and reduce the stock in one SQL statement | 100 buyers, 10 in stock: exactly 10 orders |
| The same order is sent twice | Every order has a key, and the same key returns the first order | One order |
| Slow search | A trigram index in PostgreSQL | 218–276 ms before, 24–30 ms after (100,000 made-up products, on my laptop) |
| Razorpay is down during a refund | The refund is saved first, and a job tries again every minute | The refund is still sent, and only once |

## Start it

You need [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
git clone https://github.com/hsr108/Buyting.git
cd Buyting/buyting-backend
cp .env.sample .env
docker compose up -d --build
```

| Page | Address |
|---|---|
| Shop | http://localhost:5173 |
| Admin portal | http://localhost:3000 |
| API documentation | http://localhost:8000/api-docs |
| Database page (Adminer) | http://localhost:8081 |

The shop is empty at first. To add products, you need an admin:

1. Create an account in the shop. Without email settings, the code is in the API log: `docker compose logs api`
2. Make that account an admin (use your own email):

   ```bash
   docker compose exec postgres psql -U buyting -d buyting -c "UPDATE users SET role = 'admin' WHERE email = 'you@example.com'"
   ```

3. Log in to the admin portal, then add a category and a product.

Emails, picture uploads, Google login and online payment need your own keys in `.env`. Cash on delivery works without them.

## Run the tests

You need Node 24 and Docker. The tests use their own empty databases, never your data.

```bash
cd buyting-backend
npm ci
node tests/run.js
```

## Folders

| Folder | What is inside |
|---|---|
| [buyting-backend](buyting-backend) | API, database tables and tests |
| [buyting-frontend](buyting-frontend) | Shop |
| [buyting-admin-portal](buyting-admin-portal) | Admin portal |