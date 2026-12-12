# Hotel Management MVP Deployment Guide

This guide deploys the frontend and Express API as two Vercel projects from one GitHub repository. The API uses a hosted PostgreSQL database.

## 1. Upload the project to GitHub

Use the contents of `hotel-management-github-upload` as the repository contents. The repository root should contain `package.json`, `src/`, `frontend/`, `README.md`, and `API_CONTRACT.md`.

Do not upload `node_modules`, `frontend/node_modules`, `frontend/dist`, or a real `.env` file. Keep database credentials in Vercel environment variables.

## 2. Create a hosted PostgreSQL database

Create a PostgreSQL database with a provider of your choice. Vercel's Marketplace offers PostgreSQL integrations, including external providers. Use the provider's connection string; if it offers a pooled connection string for serverless applications, use that one.

The API expects this environment variable:

```text
DATABASE_URL=<your PostgreSQL connection string>
```

The API runs `src/sql/schema.sql` during startup. The database user must be allowed to create and alter the project's tables and constraints.

## 3. Deploy the API to Vercel

1. In Vercel, create a project from the GitHub repository.
2. Set **Root Directory** to the repository root (`.`).
3. Let Vercel detect the Express application from `src/server.ts`. The project uses the Express server entry point and does not need the frontend build command.
4. Add the API environment variables:

   ```text
   DATABASE_URL=<your PostgreSQL connection string>
   CORS_ORIGIN=http://localhost:5173
   ```

   The local origin is a temporary value. Replace it with the deployed frontend origin after deploying the frontend. `CORS_ORIGIN` accepts comma-separated origins if you also want to allow a preview URL.

5. Deploy and copy the API deployment URL, for example `https://hotel-api-example.vercel.app`.

## 4. Deploy the frontend to Vercel

1. Create a second Vercel project from the same GitHub repository.
2. Set **Root Directory** to `frontend`.
3. Select Vite if Vercel does not detect it automatically. Use:

   ```text
   Build Command: npm run build
   Output Directory: dist
   ```

4. Add this environment variable, using the API URL from the previous step and no trailing slash:

   ```text
   VITE_API_BASE_URL=https://hotel-api-example.vercel.app
   ```

5. Deploy and copy the frontend deployment URL, for example `https://hotel-dashboard-example.vercel.app`.

## 5. Allow the frontend to call the API

Open the API Vercel project settings and change `CORS_ORIGIN` to the frontend deployment origin:

```text
CORS_ORIGIN=https://hotel-dashboard-example.vercel.app
```

Use the origin only: do not add a path or trailing slash. Redeploy the API after changing the environment variable. If you use a custom frontend domain, add that origin too, separated by a comma.

## 6. Verify the deployment

Open these API URLs in a browser or send GET requests from Postman, replacing the host and date:

```text
https://hotel-api-example.vercel.app/rooms
https://hotel-api-example.vercel.app/guests
https://hotel-api-example.vercel.app/bookings
https://hotel-api-example.vercel.app/dashboard/summary?date=2026-12-12
```

Each should return JSON. Then open the frontend URL and confirm the Rooms, Guests, Bookings, and Dashboard pages show live data. Use Postman for write operations such as creating a guest, room, or booking; checking in or out; and cancelling a booking.

## Troubleshooting

- **`DATABASE_URL is required`:** add `DATABASE_URL` to the API project's Vercel environment settings and redeploy.
- **`relation does not exist`:** check the API deployment logs and confirm that its database user can run the schema SQL.
- **Browser CORS error:** make sure `CORS_ORIGIN` exactly matches the frontend origin, then redeploy the API.
- **Frontend still calls `/api/...`:** set `VITE_API_BASE_URL` in the frontend project and redeploy. The `/api` proxy in `frontend/vite.config.ts` is for local development only.
- **A Vercel deployment fails:** check the build or function logs for the specific project. Confirm that the frontend project root is `frontend` and the API project root is the repository root.

## Project environment variables

| Project | Variable | Value |
| --- | --- | --- |
| API | `DATABASE_URL` | Hosted PostgreSQL connection string |
| API | `CORS_ORIGIN` | Deployed frontend origin |
| Frontend | `VITE_API_BASE_URL` | Deployed API origin |

Do not commit production credentials. Vercel's environment variables are configured separately for Development, Preview, and Production deployments.

## Official references

- [Deploy an Express app on Vercel](https://vercel.com/kb/guide/ship-a-express-app-on-vercel)
- [Configure Vercel builds and project root directories](https://vercel.com/docs/builds/configure-a-build)
- [PostgreSQL integrations on Vercel](https://vercel.com/docs/postgres)
