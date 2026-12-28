# Buyting shop

The website where customers browse and order. React 19, Vite, Tailwind CSS. Runs on port 5173.

```bash
npm ci
npm run dev      # start
npm run build    # production build
npm run lint     # check the code
```

The API address comes from `VITE_API_URL` (default `http://localhost:8000/api/v1`).

| Folder in `src` | What is inside |
|---|---|
| `pages` | One file per page |
| `components` | Parts of pages, grouped by area. `components/ui` is shared |
| `hooks`, `context` | Loading data, forms, login state |
| `services` | Calls to the API |
| `utils`, `constants` | Small helpers and fixed lists |
