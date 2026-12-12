
export type Room = {
    room_number: number;
    room_type: string;
    price: number;
    is_available: boolean;
};


export type Booking = {
    id: number;
    guestId: number;
    roomNumber: number;
    checkInDate: Date;
    checkOutDate: Date;
    status: "confirmed" | "checked_in" | "checked_out" | "cancelled";
};

export type DashboardReservation = {
    id: number;
    guestId: number;
    guestName: string;
    roomNumber: number;
    checkInDate: string;
    checkOutDate: string;
    status: Booking["status"];
};

export type DashboardSummary = {
    date: string;
    totalRooms: number;
    occupiedRooms: number;
    occupancyRate: number;
    activeBookings: number;
    arrivals: DashboardReservation[];
    departures: DashboardReservation[];
};

export type GuestBookingRow = {
    guestId: number;
    name: string;
    contact: string;
    bookingId: number | null;
    roomNumber: number | null;
    checkInDate: Date | null;
    checkOutDate: Date | null;
};

export type RoomBookingRow = {
    roomNumber: number;
    roomType: string;
    price: number;
    bookingId: number | null;
    guestId: number | null;
    checkInDate: Date | null;
    checkOutDate: Date | null;
};

export type Guest = {
    id: number;
    name: string;
    contact: string;
}
