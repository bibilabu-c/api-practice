import type { Booking, Guest, Room } from '../types'

export const rooms: Room[] = [
  { id: 'r101', number: '101', type: 'Classic Queen', floor: 1, price: 185, status: 'Occupied' },
  { id: 'r102', number: '102', type: 'Classic Queen', floor: 1, price: 185, status: 'Available' },
  { id: 'r103', number: '103', type: 'Deluxe King', floor: 1, price: 245, status: 'Occupied' },
  { id: 'r104', number: '104', type: 'Deluxe King', floor: 1, price: 245, status: 'Cleaning' },
  { id: 'r105', number: '105', type: 'Twin Room', floor: 1, price: 210, status: 'Available' },
  { id: 'r201', number: '201', type: 'Harbour Suite', floor: 2, price: 385, status: 'Occupied' },
  { id: 'r202', number: '202', type: 'Deluxe King', floor: 2, price: 255, status: 'Available' },
  { id: 'r203', number: '203', type: 'Harbour Suite', floor: 2, price: 395, status: 'Maintenance' },
  { id: 'r204', number: '204', type: 'Twin Room', floor: 2, price: 220, status: 'Available' },
]

export const guests: Guest[] = [
  { id: 'g1', name: 'Olivia Chen', email: 'olivia.chen@email.com', phone: '+61 412 345 678', country: 'Australia', flag: '🇦🇺', stays: 4, lastStay: '12 Nov 2026', since: '2023', color: 'lavender' },
  { id: 'g2', name: 'James Wilson', email: 'j.wilson@email.com', phone: '+44 7700 900123', country: 'United Kingdom', flag: '🇬🇧', stays: 2, lastStay: '08 Nov 2026', since: '2024', color: 'mint' },
  { id: 'g3', name: 'Sofia Martinez', email: 'sofia.m@email.com', phone: '+34 612 345 678', country: 'Spain', flag: '🇪🇸', stays: 6, lastStay: '04 Nov 2026', since: '2022', color: 'peach' },
  { id: 'g4', name: 'Liam O’Connor', email: 'liam.oconnor@email.com', phone: '+353 85 123 4567', country: 'Ireland', flag: '🇮🇪', stays: 1, lastStay: 'Today', since: '2026', color: 'blue-soft' },
  { id: 'g5', name: 'Amara Okafor', email: 'amara.okafor@email.com', phone: '+234 803 123 4567', country: 'Nigeria', flag: '🇳🇬', stays: 3, lastStay: 'Today', since: '2024', color: 'pink' },
  { id: 'g6', name: 'Noah Thompson', email: 'noah.t@email.com', phone: '+1 415 555 0182', country: 'United States', flag: '🇺🇸', stays: 2, lastStay: '29 Oct 2026', since: '2025', color: 'sand' },
]

export const bookings: Booking[] = [
  { id: 'BK-2084', guest: 'Olivia Chen', room: '201', checkIn: '16 Nov', checkOut: '19 Nov', status: 'Confirmed', total: 1155, arrival: '10:30 am' },
  { id: 'BK-2083', guest: 'James Wilson', room: '104', checkIn: '16 Nov', checkOut: '18 Nov', status: 'Confirmed', total: 490, arrival: '12:00 pm' },
  { id: 'BK-2082', guest: 'Sofia Martinez', room: '103', checkIn: '15 Nov', checkOut: '20 Nov', status: 'Confirmed', total: 1225, arrival: '9:15 am' },
  { id: 'BK-2081', guest: 'Amara Okafor', room: '105', checkIn: '17 Nov', checkOut: '19 Nov', status: 'Confirmed', total: 420 },
  { id: 'BK-2080', guest: 'Noah Thompson', room: '102', checkIn: '18 Nov', checkOut: '21 Nov', status: 'Confirmed', total: 555, arrival: '2:45 pm' },
  { id: 'BK-2079', guest: 'Liam O’Connor', room: '202', checkIn: '16 Nov', checkOut: '17 Nov', status: 'Confirmed', total: 255, arrival: '11:20 am' },
  { id: 'BK-2078', guest: 'Olivia Chen', room: '101', checkIn: '04 Nov', checkOut: '06 Nov', status: 'Cancelled', total: 370 },
]
