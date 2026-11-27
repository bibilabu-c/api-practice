# Havenstay frontend

Local React + TypeScript + Vite UI for the hotel management learning project. It contains no backend implementation. The Express/PostgreSQL API lives at the repository root.

## Run locally

```sh
cd frontend
npm install
npm run dev
```

## Structure

- `src/App.tsx` — page layout and mock interactions.
- `src/data/mockData.ts` — sample rooms, guests and bookings.
- `src/services/hotelService.ts` — replaceable data access boundary.
- `src/types.ts` — provisional frontend data shapes.

The Rooms page now reads, creates and updates availability through the current Express API. Vite proxies `/api/*` to `http://localhost:3000/*` during development, so the browser does not need a separate CORS setup. Guest, booking and dashboard data remain mocked. Update `hotelService.ts` to match backend contracts as those modules are completed.

Start both servers in separate terminals:

```sh
# repository root
npm run dev

# frontend directory
npm run dev
```

## Provisional API operations

See the repository-root [`API_CONTRACT.md`](../API_CONTRACT.md) for the current Rooms request and response shapes.

- **Rooms:** list and filter rooms; get room by ID; create room; update room details or status.
- **Guests:** list and search guests; get guest details and booking history.
- **Bookings:** list and filter bookings; get booking details; create booking; cancel booking.
- **Dashboard (later):** retrieve room totals, occupancy, active bookings, arrivals and departures.

These describe UI needs only. The current Rooms calls use `GET /rooms`, `POST /room`, and `PUT /room/:roomNumber`; the other operations remain provisional. Define actual routes, validation, conflict checks and response formats in the backend.
