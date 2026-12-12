# Havenstay frontend

React, TypeScript, and Vite frontend for the hotel management MVP. The Express API and PostgreSQL schema are maintained in the repository root.

## Local development

Start the API from the repository root:

```sh
npm install
npm run dev
```

Start the frontend in a second terminal:

```sh
cd frontend
npm install
npm run dev
```

Vite proxies `/api/*` to `http://localhost:3000/*` during development. The frontend can use a separately hosted API by setting `VITE_API_BASE_URL` to its origin.

## Vercel frontend deployment

Create a Vercel project with `frontend` as its root directory. Use `npm run build` as the build command and `dist` as the output directory. Set `VITE_API_BASE_URL` to the deployed API origin, without a trailing slash. The API can be deployed as a second Vercel project from the same repository, with the repository root as its root directory.

The Express API and PostgreSQL database must also be deployed and reachable. Set the API project's `DATABASE_URL` to the hosted PostgreSQL connection string and `CORS_ORIGIN` to the deployed frontend origin. Keep credentials in hosting environment settings; do not commit them.

## Structure

- `src/App.tsx` contains the page layout and UI interactions.
- `src/data/mockData.ts` contains fallback sample data.
- `src/services/hotelService.ts` contains HTTP requests and API response mapping.
- `src/types.ts` contains frontend data types.

See the repository-root [`API_CONTRACT.md`](../API_CONTRACT.md) for the current API endpoints and request/response shapes.
