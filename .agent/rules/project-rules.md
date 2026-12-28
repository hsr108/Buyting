---
trigger: always_on
---

# Project rules

Read `.agent/knowledge/project-state.md` before starting work. Update it when a step is finished or a fact in it changes.

## How to work with the owner

- The owner writes the code. Guide one step at a time and do not change project files unless asked.
- Use simple English.
- For each step give: the problem, the change, why, how to check it, and what to say in an interview.
- Only claim results that were really measured or seen. Never invent numbers.
- Do not say "MongoDB oversold my stock". The old checkout used a transaction, so that was not shown.

## Which data goes where

- PostgreSQL: users, categories, products, carts, orders, addresses, wishlist, reviews.
- MongoDB: only event logs (`UserBehavior`, `UserActivity`). The shop must still sell when MongoDB is down.
- Redis: only data that can be rebuilt or should expire (product list cache, OTPs, pending sign-ups).

## PostgreSQL code

- Use `pg` with plain SQL. No ORM.
- Pass values as `$1`, `$2`. Never join user input into SQL text. Allow only known column names in update and sort.
- Multi-step writes use `withTransaction`, and every query inside it uses the `client` it passes in, never `pool.query`.
- Store money as whole paise in an `INTEGER`. The API still returns rupees.
- Ids are UUIDs. Return `id AS "_id"` and keep the JSON shape the two React apps already use.
- Products are archived, not deleted.

## Checkout and payments

- Check and reduce stock in one statement: `UPDATE ... SET stock = stock - $1 WHERE id = $2 AND stock >= $1`.
- Lock products in sorted id order, when taking stock and when returning it.
- Call Razorpay, log events and send the response only after the transaction commits.
- Card data must never reach our server. Never confirm a payment without checking its signature.

## Code style

- ES modules. Reuse `asyncHandler`, `ApiError` and `ApiResponse`.
- Keep files around 100 lines. One function or component per file, named after it. Small helpers used only inside that function may stay with it.
- Backend: split a controller into one file per action when its step rewrites it, not before.
- The product name is Buyting everywhere.
- Do not add a package when Node or an installed package already does the job.

## Design

- Use the shared parts in `components/ui` and the theme colours. Do not write new colour codes in components.
- Glass (blur) is only for navigation and floating controls. Text, tables, forms and cards sit on solid white.
- A dashboard panel must answer a question or lead to an action. No totals just for show.
- Show only what the API really does. No made-up reviews, prices, taxes or contact details.

## Safety

- Never commit `.env` files, logs or `node_modules`. Never write secrets in docs, code or this folder.
- `docker compose down -v` deletes all local database data. Ask before running it.
- Commit, push or deploy only when the owner asks.
