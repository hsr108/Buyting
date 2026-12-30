# Buyting API

The API for the shop and the admin portal. Node 24, Express, PostgreSQL, Redis, MongoDB. Runs on port 8000.

To start it, see the [main README](../README.md). All routes are listed at http://localhost:8000/api-docs.

| Folder | What is inside |
|---|---|
| `db` | SQL files that make the tables. They run only on an empty database |
| `src/routes` | The addresses of the API |
| `src/controllers` | One file per action, such as `createOrder.js` |
| `src/db` | SQL that several actions share, such as `placeOrder.js` |
| `src/jobs` | Work that runs every minute: refunds and unpaid orders |
| `src/models` | MongoDB logs |
| `tests` | `node tests/run.js` runs all, `node tests/run.js cart` runs one |