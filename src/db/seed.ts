import "dotenv/config";
import { Client } from "pg";

// Adds a fixed set of fictional demo data.
// Safe to run more than once: it only inserts rows that are missing and never deletes or truncates anything.
// Reservation dates are relative to the day the script runs, in the timezone of the machine running it.

type ReservationStatus = "confirmed" | "checked_in" | "checked_out" | "cancelled";

type DemoRoom = { roomNumber: number; roomType: string; price: number; isAvailable: boolean };
type DemoGuest = { name: string; contact: string };
type DemoReservation = {
    guestContact: string;
    roomNumber: number;
    checkInOffset: number;
    checkOutOffset: number;
    status: ReservationStatus;
};

const demoRooms: DemoRoom[] = [
    { roomNumber: 101, roomType: "Classic Queen", price: 185, isAvailable: true },
    { roomNumber: 102, roomType: "Classic Queen", price: 185, isAvailable: true },
    { roomNumber: 103, roomType: "Deluxe King", price: 245, isAvailable: true },
    { roomNumber: 104, roomType: "Deluxe King", price: 245, isAvailable: true },
    { roomNumber: 105, roomType: "Twin Room", price: 210, isAvailable: true },
    { roomNumber: 201, roomType: "Harbour Suite", price: 385, isAvailable: true },
    { roomNumber: 202, roomType: "Deluxe King", price: 255, isAvailable: true },
    { roomNumber: 203, roomType: "Harbour Suite", price: 395, isAvailable: false },
    { roomNumber: 204, roomType: "Twin Room", price: 220, isAvailable: true },
    { roomNumber: 205, roomType: "Classic Queen", price: 195, isAvailable: true },
];

const demoGuests: DemoGuest[] = [
    { name: "Olivia Chen", contact: "olivia.chen@example.com" },
    { name: "James Wilson", contact: "james.wilson@example.com" },
    { name: "Sofia Martinez", contact: "sofia.martinez@example.com" },
    { name: "Liam O'Connor", contact: "liam.oconnor@example.com" },
    { name: "Amara Okafor", contact: "amara.okafor@example.com" },
    { name: "Noah Thompson", contact: "noah.thompson@example.com" },
    { name: "Mei Tanaka", contact: "mei.tanaka@example.com" },
    { name: "Lucas Silva", contact: "lucas.silva@example.com" },
];

// Offsets are days from today. Each guest/room pair is unique, and active stays never overlap in the same room.
const demoReservations: DemoReservation[] = [
    { guestContact: "olivia.chen@example.com", roomNumber: 201, checkInOffset: -10, checkOutOffset: -7, status: "checked_out" },
    { guestContact: "james.wilson@example.com", roomNumber: 103, checkInOffset: -6, checkOutOffset: -3, status: "checked_out" },
    { guestContact: "sofia.martinez@example.com", roomNumber: 101, checkInOffset: -3, checkOutOffset: 0, status: "checked_out" },
    { guestContact: "liam.oconnor@example.com", roomNumber: 105, checkInOffset: -2, checkOutOffset: 0, status: "checked_in" },
    { guestContact: "amara.okafor@example.com", roomNumber: 103, checkInOffset: -2, checkOutOffset: 2, status: "checked_in" },
    { guestContact: "noah.thompson@example.com", roomNumber: 202, checkInOffset: -1, checkOutOffset: 3, status: "checked_in" },
    { guestContact: "olivia.chen@example.com", roomNumber: 204, checkInOffset: 0, checkOutOffset: 1, status: "checked_in" },
    { guestContact: "mei.tanaka@example.com", roomNumber: 201, checkInOffset: 0, checkOutOffset: 3, status: "confirmed" },
    { guestContact: "lucas.silva@example.com", roomNumber: 104, checkInOffset: 0, checkOutOffset: 2, status: "confirmed" },
    { guestContact: "noah.thompson@example.com", roomNumber: 101, checkInOffset: 1, checkOutOffset: 4, status: "cancelled" },
    { guestContact: "james.wilson@example.com", roomNumber: 102, checkInOffset: 2, checkOutOffset: 5, status: "confirmed" },
    { guestContact: "sofia.martinez@example.com", roomNumber: 205, checkInOffset: 5, checkOutOffset: 8, status: "confirmed" },
];

function localDate(offsetDays: number): string {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + offsetDays);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function databaseHost(connectionString: string): string {
    try {
        return new URL(connectionString).hostname || "(unknown host)";
    } catch {
        return "(unknown host)";
    }
}

const connectionString = process.env.DATABASE_URL?.trim();
if (!connectionString) {
    console.error("DATABASE_URL is not set. Set it as an environment variable for this terminal, then run again.");
    process.exit(1);
}

console.log(`Seeding demo data into database host: ${databaseHost(connectionString)}`);
console.log(`Reservation dates are relative to ${localDate(0)}.`);

const client = new Client({ connectionString });
let roomsAdded = 0;
let guestsAdded = 0;
let reservationsAdded = 0;
const skipped: string[] = [];

try {
    await client.connect();
    await client.query("BEGIN");
    // Stops two seed runs from inserting the same guests at the same time.
    await client.query("SELECT pg_advisory_xact_lock(hashtext('hotel-demo-seed'))");

    for (const room of demoRooms) {
        const result = await client.query(
            "INSERT INTO room (room_number, room_type, price, is_available) VALUES ($1, $2, $3, $4) ON CONFLICT (room_number) DO NOTHING",
            [room.roomNumber, room.roomType, room.price, room.isAvailable]
        );
        roomsAdded += result.rowCount ?? 0;
    }

    const guestIds = new Map<string, number>();
    for (const guest of demoGuests) {
        const existing = await client.query<{ id: number }>(
            "SELECT id FROM guest WHERE contact = $1 ORDER BY id LIMIT 1",
            [guest.contact]
        );
        const existingId = existing.rows[0]?.id;
        if (existingId !== undefined) {
            guestIds.set(guest.contact, existingId);
            continue;
        }
        const inserted = await client.query<{ id: number }>(
            "INSERT INTO guest (name, contact) VALUES ($1, $2) RETURNING id",
            [guest.name, guest.contact]
        );
        const insertedId = inserted.rows[0]?.id;
        if (insertedId === undefined) {
            throw new Error(`Could not create demo guest ${guest.name}`);
        }
        guestIds.set(guest.contact, insertedId);
        guestsAdded += 1;
    }

    for (const reservation of demoReservations) {
        const guestId = guestIds.get(reservation.guestContact);
        if (guestId === undefined) {
            throw new Error(`Unknown demo guest ${reservation.guestContact}`);
        }
        const label = `${reservation.guestContact} in room ${reservation.roomNumber}`;
        const checkInDate = localDate(reservation.checkInOffset);
        const checkOutDate = localDate(reservation.checkOutOffset);

        const alreadySeeded = await client.query(
            "SELECT 1 FROM reservation WHERE guest_id = $1 AND room_number = $2 LIMIT 1",
            [guestId, reservation.roomNumber]
        );
        if ((alreadySeeded.rowCount ?? 0) > 0) {
            continue;
        }

        if (reservation.status === "confirmed" || reservation.status === "checked_in") {
            const overlap = await client.query(
                "SELECT 1 FROM reservation WHERE room_number = $1 AND status IN ('confirmed', 'checked_in') AND check_in_date < $3::date AND check_out_date > $2::date LIMIT 1",
                [reservation.roomNumber, checkInDate, checkOutDate]
            );
            if ((overlap.rowCount ?? 0) > 0) {
                skipped.push(`${label}: room already has an overlapping active booking`);
                continue;
            }
        }

        await client.query(
            "INSERT INTO reservation (guest_id, room_number, check_in_date, check_out_date, status) VALUES ($1, $2, $3::date, $4::date, $5)",
            [guestId, reservation.roomNumber, checkInDate, checkOutDate, reservation.status]
        );
        reservationsAdded += 1;
    }

    await client.query("COMMIT");

    console.log(`Rooms added: ${roomsAdded} (${demoRooms.length - roomsAdded} already existed)`);
    console.log(`Guests added: ${guestsAdded} (${demoGuests.length - guestsAdded} already existed)`);
    console.log(`Reservations added: ${reservationsAdded}`);
    for (const reason of skipped) {
        console.log(`Skipped ${reason}`);
    }
    console.log("Demo data ready.");
} catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    console.error("Seeding failed. No changes were saved.");
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
} finally {
    await client.end().catch(() => undefined);
}
