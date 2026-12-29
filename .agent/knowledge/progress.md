# Progress

Last updated: 2026-12-29

✅ done   👉 doing now   ⬜ not started

**Done: 20 of 40 parts.**

| Step | Topic | Parts done |
|---|---|---|
| 0 | Prepare | 1 of 1 ✅ |
| 1 | Docker | 1 of 1 ✅ |
| 2 | Move data to PostgreSQL | 13 of 18 👉 |
| 3 | Checkout that cannot oversell | 4 of 5 |
| 4 | Test with 100 buyers | 1 of 1 ✅ |
| 5 | Same order sent twice | 0 of 1 |
| 6 | Online payment | 0 of 3 |
| 7 | Faster search | 0 of 1 (can wait until after deploy) |
| 8 | Redis | 0 of 2 |
| 9 | Load test | 0 of 1 (can wait until after deploy) |
| 10 | Deploy | 0 of 6 |

## Step 0. Prepare
- ✅ 0A One repo, clean-up, Node 24

## Step 1. Docker
- ✅ 1A Everything starts with one command

## Step 2. Move data to PostgreSQL
- ✅ 2A Tables
- ✅ 2B Tables for cart and orders
- ✅ 2C Connect the API
- ✅ 2D Sign-up and login
- ✅ 2E-1 Profile
- ✅ 2E-2 Addresses
- ✅ 2F-1 Categories
- ✅ 2F-2 Products
- ✅ 2F-3 Search and filters
- ✅ 2G-1 Cart
- ✅ 2G-2 Wishlist
- 👉 2G-3 Reviews
- ⬜ 2H-1 Admin: users
- ⬜ 2H-2 Admin: dashboard
- ⬜ 2H-3 Activity logs
- ⬜ 2H-4 Shop works when MongoDB is down
- ✅ 2I-1 Tests that run with one command
- ✅ 2I-2 Adminer, to look at the database

## Step 3. Checkout that cannot oversell
- ✅ 3A Place an order (cash on delivery)
- ✅ 3B See your orders
- ✅ 3C Cancel an order
- ✅ 3D Admin orders
- ⬜ 3E Saving a product in the admin portal must not overwrite the stock

## Step 4. Test with 100 buyers
- ✅ 4A 100 buyers, 10 in stock: exactly 10 orders (`tests/many-buyers.test.js`)

## Step 5. Same order sent twice
- ⬜ 5A Sending an order twice makes only one order

## Step 6. Online payment (Razorpay test mode)
- ⬜ 6A Pay online in the shop
- ⬜ 6B Check that the payment is real (signature and webhook)
- ⬜ 6C Failed or unpaid orders give the stock back

## Step 7. Faster search
- ⬜ 7A Indexes, with times measured before and after

## Step 8. Redis
- ⬜ 8A Keep product lists in Redis
- ⬜ 8B Keep sign-up codes in Redis

## Step 9. Load test
- ⬜ 9A Test with k6

## Step 10. Deploy
- ⬜ 10A New secrets
- ⬜ 10B Picture upload keys (Cloudinary)
- ⬜ 10C Emails work on the server
- ⬜ 10D Raise the limit of 100 requests per 15 minutes
- ⬜ 10E Security check of packages, and update the README
- ⬜ 10F Put it online
