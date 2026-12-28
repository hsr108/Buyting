# Buyting admin portal

The website where the shop owner manages products, categories, orders and users. React 19, Create React App, MUI. Runs on port 3000.

```bash
npm ci
npm start        # start
npm run build    # production build
npm test         # run the tests
```

The API address comes from `REACT_APP_API_URL` (default `http://localhost:8000/api/v1`).

| Folder in `src` | What is inside |
|---|---|
| `pages` | One file per page |
| `components` | Parts of pages, grouped by area. `components/ui` is shared |
| `hooks`, `context` | Loading data, forms, login state |
| `services` | Calls to the API |
| `utils`, `constants` | Small helpers and fixed lists |
