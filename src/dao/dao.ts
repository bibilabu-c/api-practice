import pool from "../db/pool.js";
import type { Booking, DashboardReservation, DashboardSummary, GuestBookingRow, Guest, Room, RoomBookingRow } from "../types/types.js";
export { getGuestById, createGuest, checkroomAvailability, createroom, getroomByNumber, updateroomStatus, getallguests, searchguest, getguestbooking, getallrooms, getallbookings, geteveryroombooking, getroombooking, getguestbookingbyroom, getguestbookingbydate, createbooking, updatebooking, cancelbooking, getbookingbyid, getbookingbyguest, checkinbooking, checkoutbooking, getDashboardSummary };
async function getGuestById(id: number): Promise<Guest | null> {
    const result = await pool.query<Guest>('SELECT * FROM guest WHERE id = $1', [id]);
    return result.rows[0] || null;
}

async function createGuest(guestName: string, guestContact: string): Promise<Guest | null> {
    const result = await pool.query<Guest>('INSERT INTO guest (name, contact) VALUES ($1, $2) RETURNING *', [guestName, guestContact]);
    return result.rows[0] || null;
}

async function getallguests(): Promise<Guest[] | null> {
    const result = await pool.query<Guest>('SELECT * FROM guest');
    return result.rows || null;
}

async function searchguest(name: string, contact: string): Promise<Guest[] | null> {
    const result = await pool.query<Guest>('SELECT * FROM guest WHERE name ILIKE $1 AND contact ILIKE $2', [`%${name}%`, `%${contact}%`]);
    return result.rows || null;
}

async function getguestbooking(guestId: number): Promise<GuestBookingRow[] | null> {
    const result = await pool.query<GuestBookingRow>(
        'SELECT g.id AS "guestId", g.name, g.contact, r.id AS "bookingId", r.room_number AS "roomNumber", r.check_in_date AS "checkInDate", r.check_out_date AS "checkOutDate" FROM guest g LEFT JOIN reservation r ON g.id = r.guest_id WHERE g.id = $1',
        [guestId]
    );
    return result.rows || null;
}
async function checkroomAvailability(checkInDate: Date, checkOutDate: Date): Promise<Room[] | null> {
    const result = await pool.query<Room>('SELECT r.room_number, r.room_type, r.price, r.is_available FROM room AS r LEFT JOIN reservation AS res ON res.room_number = r.room_number AND res.status IN (\'confirmed\', \'checked_in\') AND res.check_in_date < $2 AND res.check_out_date > $1 WHERE res.id IS NULL AND r.is_available = true', [checkInDate, checkOutDate]);
    return result.rows || null;
}

async function createroom(roomNumber: number, roomType: string, roomPrice: number, isAvailable: boolean): Promise<Room | null> {
    const result = await pool.query<Room>('INSERT INTO room (room_number, room_type, price, is_available) VALUES ($1, $2, $3, $4) RETURNING *', [roomNumber, roomType, roomPrice, isAvailable]);
    return result.rows[0] || null;
}

async function getroomByNumber(roomNumber: number): Promise<Room | null> {
    const result = await pool.query<Room>('SELECT * FROM room WHERE room_number = $1', [roomNumber]);
    return result.rows[0] || null;
}

async function updateroomStatus(roomNumber: number, isAvailable: boolean): Promise<Room | null> {
    const result = await pool.query<Room>('UPDATE room SET is_available = $2 WHERE room_number = $1 RETURNING *', [roomNumber, isAvailable]);
    return result.rows[0] || null;
}

async function getallrooms(): Promise<Room[] | null> {
    const result = await pool.query<Room>('SELECT * FROM room');
    return result.rows || null;
}

async function getallbookings(): Promise<Booking[] | null> {
    const result = await pool.query<Booking>('SELECT id, guest_id AS "guestId", room_number AS "roomNumber", check_in_date AS "checkInDate", check_out_date AS "checkOutDate", status FROM reservation');
    return result.rows || null;
}

async function geteveryroombooking(): Promise<RoomBookingRow[] | null> {
    const result = await pool.query<RoomBookingRow>('SELECT ro.room_number AS "roomNumber", ro.room_type AS "roomType", ro.price, re.id AS "bookingId", re.guest_id AS "guestId", re.check_in_date AS "checkInDate", re.check_out_date AS "checkOutDate" FROM room ro LEFT JOIN reservation re ON ro.room_number = re.room_number');
    return result.rows || null;
}

async function getroombooking(roomNumber: number): Promise<RoomBookingRow[] | null> {
    const result = await pool.query<RoomBookingRow>('SELECT ro.room_number AS "roomNumber", ro.room_type AS "roomType", ro.price, re.id AS "bookingId", re.guest_id AS "guestId", re.check_in_date AS "checkInDate", re.check_out_date AS "checkOutDate" FROM room ro LEFT JOIN reservation re ON ro.room_number = re.room_number WHERE ro.room_number = $1', [roomNumber]);
    return result.rows || null;
}

async function getguestbookingbyroom(roomNumber: number, guestId: number): Promise<GuestBookingRow[] | null> {
    const result = await pool.query<GuestBookingRow>('SELECT g.id AS "guestId", g.name, g.contact, re.id AS "bookingId", re.room_number AS "roomNumber", re.check_in_date AS "checkInDate", re.check_out_date AS "checkOutDate" FROM guest g LEFT JOIN reservation re ON g.id = re.guest_id WHERE re.room_number = $1 AND g.id = $2', [roomNumber, guestId]);
    return result.rows || null;
}

async function getguestbookingbydate(checkInDate: Date, checkOutDate: Date, guestId: number): Promise<GuestBookingRow[] | null> {
    const result = await pool.query<GuestBookingRow>('SELECT g.id AS "guestId", g.name, g.contact, re.id AS "bookingId", re.room_number AS "roomNumber", re.check_in_date AS "checkInDate", re.check_out_date AS "checkOutDate" FROM guest g LEFT JOIN reservation re ON g.id = re.guest_id WHERE re.check_in_date < $2 AND re.check_out_date > $1 AND g.id = $3', [checkInDate, checkOutDate, guestId]);
    return result.rows || null;
}

async function createbooking(guestId: number, roomNumber: number, checkInDate: Date, checkOutDate: Date): Promise<Booking | null> {
    const result = await pool.query<Booking>('INSERT INTO reservation (guest_id, room_number, check_in_date, check_out_date) VALUES ($1, $2, $3, $4) RETURNING id, guest_id AS "guestId", room_number AS "roomNumber", check_in_date AS "checkInDate", check_out_date AS "checkOutDate", status', [guestId, roomNumber, checkInDate, checkOutDate]);
    return result.rows[0] || null;
}

async function updatebooking(bookingId: number, guestId: number, roomNumber: number, checkInDate: Date, checkOutDate: Date): Promise<Booking | null> {
    const result = await pool.query<Booking>('UPDATE reservation SET guest_id = $2, room_number = $3, check_in_date = $4, check_out_date = $5 WHERE id = $1 AND status = \'confirmed\' RETURNING id, guest_id AS "guestId", room_number AS "roomNumber", check_in_date AS "checkInDate", check_out_date AS "checkOutDate", status', [bookingId, guestId, roomNumber, checkInDate, checkOutDate]);
    return result.rows[0] || null;
}

async function cancelbooking(bookingId: number): Promise<Booking | null> {
    const result = await pool.query<Booking>('UPDATE reservation SET status = \'cancelled\' WHERE id = $1 AND status = \'confirmed\' RETURNING id, guest_id AS "guestId", room_number AS "roomNumber", check_in_date AS "checkInDate", check_out_date AS "checkOutDate", status', [bookingId]);
    return result.rows[0] || null;
}

async function getbookingbyid(bookingId: number): Promise<Booking | null> {
    const result = await pool.query<Booking>('SELECT id, guest_id AS "guestId", room_number AS "roomNumber", check_in_date AS "checkInDate", check_out_date AS "checkOutDate", status FROM reservation WHERE id = $1', [bookingId]);
    return result.rows[0] || null;
}

async function getbookingbyguest(guestId: number): Promise<Booking[] | null> {
    const result = await pool.query<Booking>('SELECT id, guest_id AS "guestId", room_number AS "roomNumber", check_in_date AS "checkInDate", check_out_date AS "checkOutDate", status FROM reservation WHERE guest_id = $1', [guestId]);
    return result.rows || null;
}

async function checkinbooking(bookingId: number): Promise<Booking | null> {
    const result = await pool.query<Booking>('UPDATE reservation SET status = \'checked_in\' WHERE id = $1 AND status = \'confirmed\' RETURNING id, guest_id AS "guestId", room_number AS "roomNumber", check_in_date AS "checkInDate", check_out_date AS "checkOutDate", status', [bookingId]);
    return result.rows[0] || null;
}

async function checkoutbooking(bookingId: number): Promise<Booking | null> {
    const result = await pool.query<Booking>('UPDATE reservation SET status = \'checked_out\' WHERE id = $1 AND status = \'checked_in\' RETURNING id, guest_id AS "guestId", room_number AS "roomNumber", check_in_date AS "checkInDate", check_out_date AS "checkOutDate", status', [bookingId]);
    return result.rows[0] || null;
}

async function getDashboardSummary(date: string): Promise<DashboardSummary | null> {
    const countsResult = await pool.query<{ totalRooms: number | string; occupiedRooms: number | string; activeBookings: number | string }>(
        `SELECT
            (SELECT COUNT(*) FROM room)::int AS "totalRooms",
            (SELECT COUNT(DISTINCT room_number) FROM reservation
                WHERE status = 'checked_in' AND check_in_date <= $1 AND check_out_date > $1)::int AS "occupiedRooms",
            (SELECT COUNT(*) FROM reservation
                WHERE status IN ('confirmed', 'checked_in') AND check_in_date <= $1 AND check_out_date > $1)::int AS "activeBookings"`,
        [date]
    );
    const arrivalsResult = await pool.query<DashboardReservation>(
        `SELECT re.id, re.guest_id AS "guestId", g.name AS "guestName", re.room_number AS "roomNumber",
            re.check_in_date AS "checkInDate", re.check_out_date AS "checkOutDate", re.status
         FROM reservation re JOIN guest g ON g.id = re.guest_id
         WHERE re.check_in_date = $1 AND re.status IN ('confirmed', 'checked_in')
         ORDER BY re.id`,
        [date]
    );
    const departuresResult = await pool.query<DashboardReservation>(
        `SELECT re.id, re.guest_id AS "guestId", g.name AS "guestName", re.room_number AS "roomNumber",
            re.check_in_date AS "checkInDate", re.check_out_date AS "checkOutDate", re.status
         FROM reservation re JOIN guest g ON g.id = re.guest_id
         WHERE re.check_out_date = $1 AND re.status IN ('checked_in', 'checked_out')
         ORDER BY re.id`,
        [date]
    );

    const counts = countsResult.rows[0];
    if (!counts) return null;

    const totalRooms = Number(counts.totalRooms);
    const occupiedRooms = Number(counts.occupiedRooms);
    return {
        date,
        totalRooms,
        occupiedRooms,
        occupancyRate: totalRooms === 0 ? 0 : Math.round((occupiedRooms / totalRooms) * 100),
        activeBookings: Number(counts.activeBookings),
        arrivals: arrivalsResult.rows,
        departures: departuresResult.rows,
    };
}

