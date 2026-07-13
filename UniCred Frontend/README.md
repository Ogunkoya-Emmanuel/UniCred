# UniCred — Frontend

React frontend for UniCred (SEES Hackathon '26). Built with Vite.

## Setup

```
npm install
npm run dev
```

Opens at http://localhost:5173.

## Backend URL

The backend base URL is a single constant at the top of `src/App.jsx`:

```js
const API_BASE = "http://127.0.0.1:8000";
```

Change this to your deployed backend URL (Render/Railway/etc.) before shipping, or wire it up
to an environment variable if you prefer:

```js
const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";
```

(add a `.env` file with `VITE_API_BASE=https://your-backend-url` if you go that route.)

## Structure

```
unicred-frontend/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx      # mounts <App />
│   └── App.jsx        # everything: pages, components, API calls, styles
```

Everything — routing (simple state-based, no react-router), API calls, and styling
(plain CSS in a template string, no Tailwind/build step needed for styling) — lives in
`App.jsx` by design, so it's easy to read top to bottom during the hackathon.

## Notes

- No auth token is persisted to localStorage/sessionStorage — it lives in React state,
  so refreshing the page logs you out. Swap in sessionStorage in `App.jsx` if you want
  persistence across refreshes (fine outside of sandboxed environments).
- `npm run build` produces a static `dist/` folder you can deploy to Vercel/Netlify/etc.
