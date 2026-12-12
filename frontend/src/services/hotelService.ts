import { bookings, guests, rooms } from '../data/mockData'
import type { Booking, DashboardSummary, Guest, Room } from '../types'

type ApiRoom = { room_number: number; room_type: string; price: number | string; is_available: boolean }
type ApiGuest = { id: number; name: string; contact: string }
type ApiBooking = { id: number; guestId: number; roomNumber: number; checkInDate: string; checkOutDate: string; status: 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled' }
const configuredApiBase = import.meta.env.VITE_API_BASE_URL?.trim()
const apiBase = configuredApiBase ? configuredApiBase.replace(/\/+$/, '') : '/api'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBase}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  if (!response.ok) {
    const details = await response.text()
    let message = details
    try {
      const body = JSON.parse(details) as { error?: unknown }
      if (typeof body.error === 'string') message = body.error
    } catch {
      // Keep the raw response body when the API does not return JSON.
    }
    throw new Error(message || `API request failed (${response.status})`)
  }
  return response.json() as Promise<T>
}

const toRoom = (room: ApiRoom): Room => ({
  id: String(room.room_number),
  number: String(room.room_number),
  type: room.room_type,
  price: Number(room.price),
  status: room.is_available ? 'Available' : 'Unavailable',
})

const toGuest = (guest: ApiGuest): Guest => ({
  id: String(guest.id), name: guest.name, email: 'Not provided', phone: guest.contact,
  country: 'Not provided', flag: '', stays: 0, lastStay: '—', since: '—', color: 'lavender',
})

const displayDate = (value: string) => new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString('en-AU', { day: '2-digit', month: 'short' })

const stayNights = (checkIn: string, checkOut: string) => Math.max(1, Math.round((Date.parse(checkOut.slice(0, 10)) - Date.parse(checkIn.slice(0, 10))) / 86_400_000))

const toBooking = (booking: ApiBooking, guestById: Map<number, Guest>, roomByNumber: Map<number, Room>): Booking => {
  const room = roomByNumber.get(booking.roomNumber)
  return {
    id: `BK-${booking.id}`, apiId: booking.id, guestId: String(booking.guestId),
    guest: guestById.get(booking.guestId)?.name ?? `Guest ${booking.guestId}`,
    room: String(booking.roomNumber), checkIn: displayDate(booking.checkInDate), checkOut: displayDate(booking.checkOutDate),
    status: ({ confirmed: 'Confirmed', checked_in: 'Checked in', checked_out: 'Checked out', cancelled: 'Cancelled' } as const)[booking.status],
    total: room ? room.price * stayNights(booking.checkInDate, booking.checkOutDate) : 0,
  }
}

export const hotelService = {
  async listRooms(): Promise<Room[]> {
    const data = await request<ApiRoom[]>('/rooms')
    return data.map(toRoom)
  },
  async createRoom(room: { number: string; type: string; price: number }): Promise<Room> {
    const data = await request<ApiRoom>('/room', {
      method: 'POST',
      body: JSON.stringify({ roomNumber: Number(room.number), roomType: room.type, roomPrice: room.price, isAvailable: true }),
    })
    return toRoom(data)
  },
  async setRoomAvailability(roomNumber: string, isAvailable: boolean): Promise<Room> {
    const data = await request<ApiRoom>(`/room/${encodeURIComponent(roomNumber)}`, {
      method: 'PUT',
      body: JSON.stringify({ isAvailable }),
    })
    return toRoom(data)
  },
  async checkRoomAvailability(checkInDate: string, checkOutDate: string): Promise<Room[]> {
    const data = await request<ApiRoom[]>('/room/availability', {
      method: 'POST',
      body: JSON.stringify({ checkInDate, checkOutDate }),
    })
    return data.map(toRoom)
  },
  async listGuests(): Promise<Guest[]> {
    const data = await request<ApiGuest[]>('/guests')
    return data.map(toGuest)
  },
  async createGuest(guest: { name: string; contact: string }): Promise<Guest> {
    const data = await request<ApiGuest>('/guest', {
      method: 'POST', body: JSON.stringify({ guestName: guest.name, guestContact: guest.contact }),
    })
    return toGuest(data)
  },
  async listBookings(): Promise<Booking[]> {
    const [bookingsData, guestsData, roomsData] = await Promise.all([
      request<ApiBooking[]>('/bookings'), request<ApiGuest[]>('/guests'), request<ApiRoom[]>('/rooms'),
    ])
    const guestById = new Map(guestsData.map((guest) => [guest.id, toGuest(guest)]))
    const roomByNumber = new Map(roomsData.map((room) => [room.room_number, toRoom(room)]))
    return bookingsData.map((booking) => toBooking(booking, guestById, roomByNumber))
  },
  async createBooking(input: { guestId: number; roomNumber: number; checkInDate: string; checkOutDate: string }): Promise<void> {
    await request<ApiBooking>('/booking', { method: 'POST', body: JSON.stringify(input) })
  },
  async cancelBooking(bookingId: number): Promise<void> {
    await request<ApiBooking>(`/booking/${bookingId}/cancel`, { method: 'PATCH' })
  },
  async checkInBooking(bookingId: number): Promise<void> {
    await request<ApiBooking>(`/booking/${bookingId}/check-in`, { method: 'PATCH' })
  },
  async checkOutBooking(bookingId: number): Promise<void> {
    await request<ApiBooking>(`/booking/${bookingId}/check-out`, { method: 'PATCH' })
  },
  async getDashboardSummary(date: string): Promise<DashboardSummary> {
    return request<DashboardSummary>(`/dashboard/summary?date=${encodeURIComponent(date)}`)
  },
}

// Initial UI uses local state for mock interactions. Export seed data through the
// service boundary so components do not depend on mock-data file locations.
export { bookings, guests, rooms }
