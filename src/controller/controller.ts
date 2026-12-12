import { } from "../db/pool.js";
import { handleCreateGuest, handleGetGuestById, handleCheckRoomAvailability, handleCreateRoom, handleGetRoomByNumber, handleUpdateRoomStatus, handleGetAllGuests, handleSearchGuest, handleGetGuestBooking, handleGetAllRooms, handleGetAllBookings, handleGetEveryRoomBooking, handleGetRoomBooking, handleGetGuestBookingByRoom, handleGetGuestBookingByDate, handleCreateBooking, handleUpdateBooking, handleCancelBooking, handleGetBookingById, handleGetBookingByGuest, handleCheckInBooking, handleCheckOutBooking, handleGetDashboardSummary } from "../service/service.js";
import type { Request, Response } from "express";
export { createGuest, getGuestById, checkRoomAvailability, createRoom, getRoomByNumber, updateRoomStatus, getAllGuests, searchGuest, getGuestBooking, getAllRooms, getAllBookings, getEveryRoomBooking, getRoomBooking, getGuestBookingByRoom, getGuestBookingByDate, createBooking, updateBooking, cancelBooking, getBookingById, getBookingByGuest, checkInBooking, checkOutBooking, getDashboardSummary };
async function createGuest(req: Request, res: Response): Promise<void> {
    const body = req.body ?? {};
    const guestName = typeof body.guestName === "string" ? body.guestName.trim() : "";
    const guestContact = typeof body.guestContact === "string" ? body.guestContact.trim() : "";

    if (!guestName || guestName.length > 100) {
        res.status(400).json({ error: "Guest name must be between 1 and 100 characters" });
        return;
    }
    if (!guestContact || guestContact.length > 255) {
        res.status(400).json({ error: "Guest contact must be between 1 and 255 characters" });
        return;
    }

    try {
        const guest = await handleCreateGuest(guestName, guestContact);
        if (!guest) {
            res.status(500).json({ error: "Failed to create guest" });
            return;
        }
        res.status(201).json(guest);
    } catch (error) {
        res.status(500).json({ error: "Failed to create guest" });
    }
}
async function getGuestById(req: Request, res: Response): Promise<void> {
    const id = Number(req.params.guestId);
    try {
        const guest = await handleGetGuestById(id);
        if (guest) {
            res.status(200).json(guest);
        } else {
            res.status(404).json({ error: "Guest not found" });
        }
    } catch (error) {
        res.status(500).json({ error: "Failed to retrieve guest" });
    }
}

async function checkRoomAvailability(req: Request, res: Response): Promise<void> {
    const { checkInDate, checkOutDate } = req.body;
    try {
        const availableRooms = await handleCheckRoomAvailability(new Date(checkInDate), new Date(checkOutDate));
        res.status(200).json(availableRooms);
    } catch (error) {
        res.status(500).json({ error: "Failed to check room availability" });
    }

}

async function createRoom(req: Request, res: Response): Promise<void> {
    const body = req.body ?? {};
    const { roomNumber, roomPrice, isAvailable } = body;
    const roomType = typeof body.roomType === "string" ? body.roomType.trim() : "";

    if (typeof roomNumber !== "number" || !Number.isInteger(roomNumber) || roomNumber <= 0) {
        res.status(400).json({ error: "Room number must be a positive integer" });
        return;
    }
    if (!roomType || roomType.length > 50) {
        res.status(400).json({ error: "Room type must be between 1 and 50 characters" });
        return;
    }
    if (typeof roomPrice !== "number" || !Number.isFinite(roomPrice) || roomPrice <= 0) {
        res.status(400).json({ error: "Room price must be a positive number" });
        return;
    }
    if (typeof isAvailable !== "boolean") {
        res.status(400).json({ error: "Availability must be a boolean" });
        return;
    }

    try {
        const room = await handleCreateRoom(roomNumber, roomType, roomPrice, isAvailable);
        if (!room) {
            res.status(500).json({ error: "Failed to create room" });
            return;
        }
        res.status(201).json(room);
    } catch (error) {
        res.status(500).json({ error: "Failed to create room" });
    }
}

async function getRoomByNumber(req: Request, res: Response): Promise<void> {
    const roomNumber = Number(req.params.roomNumber);
    try {
        const room = await handleGetRoomByNumber(roomNumber);
        if (room) {
            res.status(200).json(room);
        } else {
            res.status(404).json({ error: "Room not found" });
        }
    } catch (error) {
        res.status(500).json({ error: "Failed to retrieve room" });
    }
}


async function updateRoomStatus(req: Request, res: Response): Promise<void> {
    const roomNumber = Number(req.params.roomNumber);
    const { isAvailable } = req.body;
    try {
        const room = await handleUpdateRoomStatus(roomNumber, isAvailable);
        if (room) {
            res.status(200).json(room);
        } else {
            res.status(404).json({ error: "Room not found" });
        }
    } catch (error) {
        res.status(500).json({ error: "Failed to update room status" });
    }
}

async function getAllGuests(req: Request, res: Response): Promise<void> {
    try {
        const guests = await handleGetAllGuests();
        res.status(200).json(guests);
    } catch (error) {
        res.status(500).json({ error: "Failed to retrieve guests" });
    }
}

async function searchGuest(req: Request, res: Response): Promise<void> {
    const { name, contact } = req.query;
    if (typeof name !== "string" || name.trim().length > 100 || typeof contact !== "string" || contact.trim().length > 255) {
        res.status(400).json({ error: "Search name and contact must not exceed their allowed lengths" });
        return;
    }

    try {
        const guests = await handleSearchGuest(name.trim(), contact.trim());
        res.status(200).json(guests);
    } catch (error) {
        res.status(500).json({ error: "Failed to search guests" });
    }
}

async function getGuestBooking(req: Request, res: Response): Promise<void> {
    const guestId = Number(req.params.guestId);
    try {
        const guestBooking = await handleGetGuestBooking(guestId);
        if (guestBooking) {
            res.status(200).json(guestBooking);
        } else {
            res.status(404).json({ error: "Guest booking not found" });
        }
    } catch (error) {
        res.status(500).json({ error: "Failed to retrieve guest booking" });
    }
}


async function getAllRooms(req: Request, res: Response): Promise<void> {
    try {
        const rooms = await handleGetAllRooms();
        res.status(200).json(rooms);
    } catch (error) {
        res.status(500).json({ error: "Failed to retrieve rooms" });
    }
}

async function getAllBookings(req: Request, res: Response): Promise<void> {
    try {
        const bookings = await handleGetAllBookings();
        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ error: "Failed to retrieve bookings" });
    }

}


async function getEveryRoomBooking(req: Request, res: Response): Promise<void> {
    try {
        const bookings = await handleGetEveryRoomBooking();
        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ error: "Failed to retrieve every room booking" });
    }
}

async function getRoomBooking(req: Request, res: Response): Promise<void> {
    const roomNumber = Number(req.params.roomNumber);
    try {
        const bookings = await handleGetRoomBooking(roomNumber);
        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ error: "Failed to retrieve room booking" });
    }
}

async function getGuestBookingByRoom(req: Request, res: Response): Promise<void> {
    const roomNumber = Number(req.params.roomNumber);
    const guestId = Number(req.params.guestId);
    try {
        const bookings = await handleGetGuestBookingByRoom(roomNumber, guestId);
        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ error: "Failed to retrieve guest booking by room" });
    }
}

async function getGuestBookingByDate(req: Request, res: Response): Promise<void> {
    const { checkInDate, checkOutDate } = req.query;
    const guestId = Number(req.params.guestId);
    try {
        const bookings = await handleGetGuestBookingByDate(new Date(checkInDate as string), new Date(checkOutDate as string), guestId);
        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ error: "Failed to retrieve guest booking by date" });
    }
}


async function createBooking(req: Request, res: Response): Promise<void> {
    const { guestId, roomNumber, checkInDate, checkOutDate } = req.body;
    const checkIn = new Date(checkInDate as string);
    const checkOut = new Date(checkOutDate as string);

    if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime()) || checkIn >= checkOut) {
        res.status(400).json({ error: "Check-out date must be after check-in date" });
        return;
    }

    try {
        const booking = await handleCreateBooking(guestId, roomNumber, checkIn, checkOut);
        if (!booking) {
            res.status(409).json({ error: "The selected room is unavailable for these dates, or the guest does not exist" });
            return;
        }
        res.status(201).json(booking);
    } catch (error) {
        res.status(500).json({ error: "Failed to create booking" });
    }
}

async function updateBooking(req: Request, res: Response): Promise<void> {
    const bookingId = Number(req.params.bookingId);
    const { guestId, roomNumber, checkInDate, checkOutDate } = req.body;
    try {
        const booking = await handleUpdateBooking(bookingId, guestId, roomNumber, new Date(checkInDate as string), new Date(checkOutDate as string));
        res.status(200).json(booking);
    } catch (error) {
        res.status(500).json({ error: "Failed to update booking" });
    }
}

async function cancelBooking(req: Request, res: Response): Promise<void> {
    const bookingId = Number(req.params.bookingId);
    try {
        const booking = await handleCancelBooking(bookingId);
        if (booking) {
            res.status(200).json(booking);
        } else {
            res.status(404).json({ error: "Active booking not found" });
        }
    } catch (error) {
        res.status(500).json({ error: "Failed to cancel booking" });
    }
}

async function getBookingById(req: Request, res: Response): Promise<void> {
    const bookingId = Number(req.params.bookingId);
    try {
        const booking = await handleGetBookingById(bookingId);
        if (booking) {
            res.status(200).json(booking);
        } else {
            res.status(404).json({ error: "Booking not found" });
        }
    } catch (error) {
        res.status(500).json({ error: "Failed to retrieve booking" });
    }
}

async function getBookingByGuest(req: Request, res: Response): Promise<void> {
    const guestId = Number(req.params.guestId);
    try {
        const bookings = await handleGetBookingByGuest(guestId);
        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ error: "Failed to retrieve bookings for guest" });
    }
}

async function checkInBooking(req: Request, res: Response): Promise<void> {
    const bookingId = Number(req.params.bookingId);
    try {
        const booking = await handleCheckInBooking(bookingId);
        if (booking) {
            res.status(200).json(booking);
        } else {
            res.status(409).json({ error: "Booking cannot be checked in from its current status" });
        }
    } catch (error) {
        res.status(500).json({ error: "Failed to check in booking" });
    }
}

async function checkOutBooking(req: Request, res: Response): Promise<void> {
    const bookingId = Number(req.params.bookingId);
    try {
        const booking = await handleCheckOutBooking(bookingId);
        if (booking) {
            res.status(200).json(booking);
        } else {
            res.status(409).json({ error: "Booking cannot be checked out from its current status" });
        }
    } catch (error) {
        res.status(500).json({ error: "Failed to check out booking" });
    }
}

async function getDashboardSummary(req: Request, res: Response): Promise<void> {
    const rawDate = req.query.date;
    if (typeof rawDate !== "string") {
        res.status(400).json({ error: 'Date query parameter is required' });
        return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
        res.status(400).json({ error: 'Invalid format. Use YYYY-MM-DD' });
        return;
    }

    const parsedDate = new Date(`${rawDate}T00:00:00.000Z`);
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== rawDate) {
        res.status(400).json({ error: 'Invalid calendar date' });
        return;
    }

    try {
        const summary = await handleGetDashboardSummary(rawDate);
        if (!summary) {
            res.status(500).json({ error: 'Failed to retrieve dashboard summary' });
            return;
        }
        res.status(200).json(summary);
    } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve dashboard summary' });
    }
}
