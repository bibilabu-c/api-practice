import { getGuestById, createGuest, checkroomAvailability, createroom, getroomByNumber, updateroomStatus, getallguests, searchguest, getguestbooking, getallrooms, getallbookings, geteveryroombooking, getroombooking, getguestbookingbyroom, getguestbookingbydate, createbooking, updatebooking, cancelbooking, getbookingbyid, getbookingbyguest, checkinbooking, checkoutbooking, getDashboardSummary } from "../dao/dao.js";
import type { Booking, DashboardSummary, GuestBookingRow, Guest, Room, RoomBookingRow } from "../types/types.js";
export { handleCreateGuest, handleGetGuestById, handleCheckRoomAvailability, handleCreateRoom, handleGetRoomByNumber, handleUpdateRoomStatus, handleGetAllGuests, handleSearchGuest, handleGetGuestBooking, handleGetAllRooms, handleGetAllBookings, handleGetEveryRoomBooking, handleGetRoomBooking, handleGetGuestBookingByRoom, handleGetGuestBookingByDate, handleCreateBooking, handleUpdateBooking, handleCancelBooking, handleGetBookingById, handleGetBookingByGuest, handleCheckInBooking, handleCheckOutBooking, handleGetDashboardSummary };
async function handleCreateGuest(guestName: string, guestContact: string): Promise<Guest | null> {
    try {
        const guest = await createGuest(guestName, guestContact);
        return guest;
    } catch (error) {

        return null;
    }
}

async function handleGetGuestById(id: number): Promise<Guest | null> {
    try {
        const guest = await getGuestById(id);
        return guest;
    } catch (error) {
        return null;
    }
}

async function handleCheckRoomAvailability(checkInDate: Date, checkOutDate: Date): Promise<Room[] | null> {
    try {
        const availableRooms = await checkroomAvailability(checkInDate, checkOutDate);
        return availableRooms;
    } catch (error) {
        return null;
    }
}


async function handleCreateRoom(roomNumber: number, roomType: string, roomPrice: number, isAvailable: boolean): Promise<Room | null> {
    try {
        const room = await createroom(roomNumber, roomType, roomPrice, isAvailable);
        return room;
    } catch (error) {
        return null;
    }
}

async function handleGetRoomByNumber(roomNumber: number): Promise<Room | null> {
    try {
        const room = await getroomByNumber(roomNumber);
        return room;
    } catch (error) {
        return null;
    }
}

async function handleUpdateRoomStatus(roomNumber: number, isAvailable: boolean): Promise<Room | null> {
    try {
        const room = await updateroomStatus(roomNumber, isAvailable);
        return room;
    } catch (error) {
        return null;
    }
}
async function handleGetAllGuests(): Promise<Guest[] | null> {
    try {
        const guests = await getallguests();
        return guests;
    } catch (error) {
        return null;
    }
}

async function handleSearchGuest(name: string, contact: string): Promise<Guest[] | null> {
    try {
        const guests = await searchguest(name, contact);
        return guests;
    } catch (error) {
        return null;
    }
}

async function handleGetGuestBooking(guestId: number): Promise<GuestBookingRow[] | null> {
    try {
        const guestBooking = await getguestbooking(guestId);
        return guestBooking;
    } catch (error) {
        return null;
    }
}

async function handleGetAllRooms(): Promise<Room[] | null> {
    try {
        const rooms = await getallrooms();
        return rooms;
    } catch (error) {
        return null;
    }
}

async function handleGetAllBookings(): Promise<Booking[] | null> {
    try {
        const bookings = await getallbookings();
        return bookings;
    } catch (error) {
        return null;
    }
}

async function handleGetEveryRoomBooking(): Promise<RoomBookingRow[] | null> {
    try {
        const bookings = await geteveryroombooking();
        return bookings;
    } catch (error) {
        return null;
    }
}

async function handleGetRoomBooking(roomNumber: number): Promise<RoomBookingRow[] | null> {
    try {
        const bookings = await getroombooking(roomNumber);
        return bookings;
    } catch (error) {
        return null;
    }
}

async function handleGetGuestBookingByRoom(roomNumber: number, guestId: number): Promise<GuestBookingRow[] | null> {
    try {
        const bookings = await getguestbookingbyroom(roomNumber, guestId);
        return bookings;
    } catch (error) {
        return null;
    }
}

async function handleGetGuestBookingByDate(checkInDate: Date, checkOutDate: Date, guestId: number): Promise<GuestBookingRow[] | null> {
    try {
        const bookings = await getguestbookingbydate(checkInDate, checkOutDate, guestId);
        return bookings;
    } catch (error) {
        return null;
    }

}


async function handleCreateBooking(guestId: number, roomNumber: number, checkInDate: Date, checkOutDate: Date): Promise<Booking | null> {
    if (Number.isNaN(checkInDate.getTime()) || Number.isNaN(checkOutDate.getTime()) || checkInDate >= checkOutDate) {
        return null;
    }

    const availableRooms = await checkroomAvailability(checkInDate, checkOutDate);
    const selectedRoomIsAvailable = availableRooms?.some((room) => room.room_number === roomNumber);
    const guestExists = await getGuestById(guestId);

    if (!selectedRoomIsAvailable || !guestExists) {
        return null;
    }

    return createbooking(guestId, roomNumber, checkInDate, checkOutDate);
}


async function handleUpdateBooking(bookingId: number, guestId: number, roomNumber: number, checkInDate: Date, checkOutDate: Date): Promise<Booking | null> {
    try {
        const booking = await updatebooking(bookingId, guestId, roomNumber, checkInDate, checkOutDate);
        return booking;
    } catch (error) {
        return null;
    }

}

async function handleCancelBooking(bookingId: number): Promise<Booking | null> {
    return cancelbooking(bookingId);
}

async function handleGetBookingById(bookingId: number): Promise<Booking | null> {
    try {
        const booking = await getbookingbyid(bookingId);
        return booking;
    } catch (error) {
        return null;
    }
}

async function handleGetBookingByGuest(guestId: number): Promise<Booking[] | null> {
    try {
        const bookings = await getbookingbyguest(guestId);
        return bookings;
    } catch (error) {
        return null;
    }
}

async function handleCheckInBooking(bookingId: number): Promise<Booking | null> {
    try {
        const booking = await checkinbooking(bookingId);
        return booking;
    } catch (error) {
        return null;
    }
}

async function handleCheckOutBooking(bookingId: number): Promise<Booking | null> {
    try {
        const booking = await checkoutbooking(bookingId);
        return booking;
    } catch (error) {
        return null;
    }
}

async function handleGetDashboardSummary(date: string): Promise<DashboardSummary | null> {
    try {
        return await getDashboardSummary(date);
    } catch (error) {
        return null;
    }
}




