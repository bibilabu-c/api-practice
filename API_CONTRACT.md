# Hotel Management API Contract

This document describes the API currently used by the frontend. The Vite development server proxies `/api/...` requests to `http://localhost:3000/...`.

## Rooms

The Rooms page is connected to the live API.

- `GET /rooms` returns rooms with `room_number`, `room_type`, `price`, and `is_available`.
- `POST /room` creates a room. The request fields are `roomNumber`, `roomType`, `roomPrice`, and `isAvailable`.
- `PUT /room/:roomNumber` updates `isAvailable`.
- `POST /room/availability` accepts `checkInDate` and `checkOutDate` and returns rooms available for that date range. The frontend does not call this endpoint yet.

## Guests

The Guests page uses the live guest list and create endpoint. The guest table currently stores only a name and contact value. Email and country information shown in the UI are not stored in the database and appear as unavailable.

- `GET /guests` returns guests with `id`, `name`, and `contact`.
- `POST /guest` creates a guest. The request fields are `guestName` and `guestContact`; the database generates `id`.

## Bookings

The Bookings page is connected to the list, create, and cancellation endpoints. The reservation table stores the guest, room, check-in date, check-out date, and status. The total displayed by the frontend is an estimate based on the room rate and stay length; it is not stored in the reservation table.

- `GET /bookings` returns all reservations with `id`, `guestId`, `roomNumber`, `checkInDate`, `checkOutDate`, and `status`.
- `POST /booking` creates a reservation. The request fields are `guestId`, `roomNumber`, `checkInDate`, and `checkOutDate`. New reservations default to `confirmed`.
- `PATCH /booking/:bookingId/cancel` changes the status to `cancelled` and preserves the reservation record. It returns `404` if the reservation is already cancelled or does not exist.

The backend also implements `GET /booking/:bookingId`, `GET /booking/guest/:guestId`, `PUT /booking/:bookingId`, and room reservation queries. The frontend does not call these endpoints yet.

## Status and database

Reservation status is `confirmed` or `cancelled`. Cancelled reservations do not prevent a room from appearing in availability results.

The backend requires PostgreSQL and reads its connection string from `DATABASE_URL` in `.env`. On startup it runs `schema.sql`, which adds the reservation status column to an existing table when needed.

If an API request fails, the Rooms, Guests, and Bookings pages display mock data and show the connection state. Dashboard charts and some operational metrics are still sample presentation data.
