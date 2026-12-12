# Hotel Management API Contract

This document describes the API currently used by the frontend. During development, Vite proxies `/api/...` requests to `http://localhost:3000/...`. In production, set `VITE_API_BASE_URL` to the deployed API origin and configure the API's `CORS_ORIGIN` to the deployed frontend origin.

## Rooms

The Rooms page is connected to the live API.

- `GET /rooms` returns rooms with `room_number`, `room_type`, `price`, and `is_available`.
- `POST /room` creates a room. The request fields are `roomNumber`, `roomType`, `roomPrice`, and `isAvailable`.
- `PUT /room/:roomNumber` updates `isAvailable`.
- `POST /room/availability` accepts `checkInDate` and `checkOutDate` and returns rooms available for that date range. The booking form calls this endpoint when either date changes.

## Guests

The Guests page uses the live guest list and create endpoint. The guest table currently stores only a name and contact value. Email and country information shown in the UI are not stored in the database and appear as unavailable.

- `GET /guests` returns guests with `id`, `name`, and `contact`.
- `POST /guest` creates a guest. The request fields are `guestName` and `guestContact`; the database generates `id`.

## Bookings

The Bookings page is connected to list, create, cancellation, check-in, and check-out endpoints. The booking ID opens a detail view from the loaded booking data. The reservation table stores the guest, room, check-in date, check-out date, and status. The total displayed by the frontend is an estimate based on the room rate and stay length; it is not stored in the reservation table.

- `GET /bookings` returns all reservations with `id`, `guestId`, `roomNumber`, `checkInDate`, `checkOutDate`, and `status`.
- `POST /booking` creates a reservation. The request fields are `guestId`, `roomNumber`, `checkInDate`, and `checkOutDate`. New reservations default to `confirmed`.
- `PATCH /booking/:bookingId/cancel` changes a confirmed reservation to `cancelled` and preserves the reservation record.
- `PATCH /booking/:bookingId/check-in` changes a confirmed reservation to `checked_in`.
- `PATCH /booking/:bookingId/check-out` changes a checked-in reservation to `checked_out`.
- `GET /dashboard/summary?date=YYYY-MM-DD` returns daily room and booking summary data, plus that day's arrivals and departures.

The backend also implements `GET /booking/:bookingId`, `GET /booking/guest/:guestId`, `PUT /booking/:bookingId`, and room reservation queries. The frontend does not currently call these endpoints.

## Status and database

Reservation status is `confirmed`, `checked_in`, `checked_out`, or `cancelled`. Confirmed and checked-in reservations prevent a room from appearing in availability results when their stay overlaps the requested dates. Cancelled and checked-out reservations do not.

The backend requires PostgreSQL and reads its connection string from `DATABASE_URL` in `.env`. On startup it runs `schema.sql`, which adds the reservation status column to an existing table when needed.

If an API request fails, the Rooms, Guests, and Bookings pages display mock data and show the connection state. Dashboard summary cards and arrivals/departures use the API when available; the weekly occupancy chart remains sample presentation data.

## Planned Work (Provisional)

The items below describe gaps between the current UI and backend. Endpoint shapes are proposals for planning and can change when the backend modules are implemented.

### Existing backend endpoints not currently used by the frontend

- `GET /booking/:bookingId` returns one reservation. The current detail view uses the row already loaded by `GET /bookings`, so a separate request is not needed for the MVP.
- `GET /booking/guest/:guestId` returns one guest's reservations. The current guest profile derives history from the loaded bookings list; this endpoint can replace that approach later.
- `PUT /booking/:bookingId` updates the guest, room, and dates. There is no booking edit control in the current UI.

### Implemented booking creation rules

Booking creation checks that `checkOutDate` is after `checkInDate`, that the selected room appears in the date availability query results, and that the guest exists. It returns `400` for invalid dates and `409` when the room is unavailable or the guest does not exist. The frontend availability query helps users choose a room; the backend remains authoritative when creating the booking.

Updating bookings is not exposed in the current UI. If editing is added, the backend must also check date overlaps while excluding the booking being edited. The current room update endpoint only changes `isAvailable`; editing room type or price can wait until the UI needs it. Search, filters, navigation, and opening a detail modal can remain frontend interactions over the loaded data.

### Implemented module: check-in and check-out

The database status model allows `confirmed`, `checked_in`, `checked_out`, and `cancelled`. The current allowed transitions are:

- `confirmed` → `checked_in`
- `checked_in` → `checked_out`
- `confirmed` → `cancelled`

Invalid status transitions return `409`.

### Implemented module: dashboard statistics

`GET /dashboard/summary?date=YYYY-MM-DD` summarizes one calendar day. It returns `date`, `totalRooms`, `occupiedRooms`, `occupancyRate`, `activeBookings`, `arrivals`, and `departures`. A stay counts as occupying the requested date when `checkInDate <= date` and `checkOutDate > date`. The frontend uses the summary for its daily KPIs and arrival/departure lists. Weekly chart data is not part of this MVP endpoint.

### Current UI items that still use sample behavior

- Dashboard weekly occupancy chart and trend figures.
- Guest email, country, stay count, and last-stay fields; the guest table currently stores only name and contact.
- Guest export, guest filters, and the help-center button.
