import { createGuest, getGuestById, checkRoomAvailability, createRoom, getRoomByNumber, updateRoomStatus, getAllGuests, searchGuest, getGuestBooking, getAllRooms, getAllBookings, getEveryRoomBooking, getRoomBooking, getGuestBookingByRoom, getGuestBookingByDate, createBooking, updateBooking, cancelBooking, getBookingById, getBookingByGuest, checkInBooking, checkOutBooking, getDashboardSummary } from "../controller/controller.js";
export { guestRouter, roomRouter, bookingRouter };
const guestRouter = (app: any) => {
    app.post("/guest", createGuest);

    app.get("/guests", getAllGuests);
    app.get("/guest/search", searchGuest);
    app.get("/guest/:guestId", getGuestById);
    app.get("/guest/:guestId/bookings", getGuestBooking);
    app.get("/guest/:guestId/bookings/room/:roomNumber", getGuestBookingByRoom);
    app.get("/guest/:guestId/bookings/date", getGuestBookingByDate);


};

const bookingRouter = (app: any) => {
    app.post("/booking", createBooking);
    app.put("/booking/:bookingId", updateBooking);
    app.patch("/booking/:bookingId/cancel", cancelBooking);
    app.get("/booking/:bookingId", getBookingById);
    app.get("/booking/guest/:guestId", getBookingByGuest);
    app.get("/bookings", getAllBookings);
    app.get("/bookings/room/:roomNumber", getRoomBooking);
    app.get("/bookings/rooms", getEveryRoomBooking);
    app.patch("/booking/:bookingId/check-in", checkInBooking);
    app.patch("/booking/:bookingId/check-out", checkOutBooking);
    app.get("/dashboard/summary", getDashboardSummary);

};

const roomRouter = (app: any) => {
    app.post("/room/availability", checkRoomAvailability);
    app.post("/room", createRoom);
    app.get("/room/:roomNumber", getRoomByNumber);
    app.put("/room/:roomNumber", updateRoomStatus);
    app.get("/rooms", getAllRooms);
};
