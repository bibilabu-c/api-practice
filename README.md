# Hotel Management MVP

A learning project for a hotel management system built with React, TypeScript, Express, and PostgreSQL.

## Run locally

Prerequisites: Node.js and a PostgreSQL database. The application initializes its tables at startup, but the database itself must already exist.

1. Copy `.env.example` to `.env` and set `DATABASE_URL` to your PostgreSQL connection string.
2. From the repository root, install dependencies and start the API:

   ```sh
   npm install
   npm run dev
   ```

3. In a second terminal, start the frontend:

   ```sh
   cd frontend
   npm install
   npm run dev
   ```

Vite serves the frontend locally and proxies API requests to the Express server.

## Project structure

- `src/` contains the Express API, database schema, and backend modules.
- `frontend/` contains the React application and its API client.
- `.env.example` shows the required local environment variables.

Never commit `.env` or real database credentials.
