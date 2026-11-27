export type RoomStatus = 'Available' | 'Unavailable' | 'Occupied' | 'Cleaning' | 'Maintenance'
export type Room = { id: string; number: string; type: string; floor?: number; price: number; status: RoomStatus }
export type BookingStatus = 'Confirmed' | 'Checked in' | 'Pending' | 'Cancelled'
export type Booking = { id: string; apiId?: number; guestId?: string; guest: string; room: string; checkIn: string; checkOut: string; status: BookingStatus; total: number; arrival?: string }
export type Guest = { id: string; name: string; email: string; phone: string; country: string; flag: string; stays: number; lastStay: string; since: string; color: string }
