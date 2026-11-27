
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
    status: "confirmed" | "cancelled";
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
