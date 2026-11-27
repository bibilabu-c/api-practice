import { useEffect, useMemo, useState } from 'react'
import {
  Activity, ArrowDownRight, ArrowUpRight, BedDouble, Bell, CalendarDays, Check,
  ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Ellipsis,
  LayoutDashboard, Menu, Plus, Search, Settings2, Sparkles, UserRound,
  UsersRound, X,
} from 'lucide-react'
import { bookings as initialBookings, guests as initialGuests, rooms as initialRooms, hotelService } from './services/hotelService'
import type { Booking, Guest, Room } from './types'
import './App.css'
import './api.css'

type Page = 'Dashboard' | 'Rooms' | 'Guests' | 'Bookings'
const navItems: { name: Page; icon: typeof LayoutDashboard }[] = [
  { name: 'Dashboard', icon: LayoutDashboard }, { name: 'Rooms', icon: BedDouble },
  { name: 'Guests', icon: UsersRound }, { name: 'Bookings', icon: CalendarDays },
]
const statusClass: Record<string, string> = { Confirmed: 'green', 'Checked in': 'blue', Pending: 'amber', Cancelled: 'red', Available: 'green', Unavailable: 'muted', Occupied: 'blue', Cleaning: 'amber', Maintenance: 'red' }
const money = (value: number) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 }).format(value)
const initials = (name: string) => name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()

function App() {
  const [page, setPage] = useState<Page>('Dashboard')
  const [roomInventory, setRoomInventory] = useState(initialRooms)
  const rooms = roomInventory
  const [roomsApiConnected, setRoomsApiConnected] = useState(false)
  const [roomsApiMessage, setRoomsApiMessage] = useState('Connecting to Rooms API…')
  const [bookingRows, setBookingRows] = useState(initialBookings)
  const [guestRows, setGuestRows] = useState(initialGuests)
  const [guestsApiConnected, setGuestsApiConnected] = useState(false)
  const [guestsApiMessage, setGuestsApiMessage] = useState('Connecting to Guests API')
  const [bookingsApiConnected, setBookingsApiConnected] = useState(false)
  const [bookingsApiMessage, setBookingsApiMessage] = useState('Connecting to Bookings API')
  const [query, setQuery] = useState('')
  const [dialog, setDialog] = useState<'room' | 'booking' | 'guest' | 'newGuest' | null>(null)
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null)
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  const [mobileNav, setMobileNav] = useState(false)

  useEffect(() => {
    let active = true
    hotelService.listRooms().then((apiRooms) => {
      if (!active) return
      setRoomInventory(apiRooms)
      setRoomsApiConnected(true)
      setRoomsApiMessage('Live data from Rooms API')
    }).catch(() => {
      if (!active) return
      setRoomInventory(initialRooms)
      setRoomsApiConnected(false)
      setRoomsApiMessage('Rooms API is offline. Showing sample rooms.')
    })
    hotelService.listGuests().then((apiGuests) => {
      if (!active) return
      setGuestRows(apiGuests)
      setGuestsApiConnected(true)
      setGuestsApiMessage('Live data from Guests API')
    }).catch(() => {
      if (!active) return
      setGuestRows(initialGuests)
      setGuestsApiConnected(false)
      setGuestsApiMessage('Guests API is offline. Showing sample guests.')
    })
    hotelService.listBookings().then((apiBookings) => {
      if (!active) return
      setBookingRows(apiBookings)
      setBookingsApiConnected(true)
      setBookingsApiMessage('Live data from Bookings API')
    }).catch(() => {
      if (!active) return
      setBookingRows(initialBookings)
      setBookingsApiConnected(false)
      setBookingsApiMessage('Bookings API is offline. Showing sample bookings.')
    })
    return () => { active = false }
  }, [])

  const filteredRooms = useMemo(() => roomInventory.filter((room) => `${room.number} ${room.type} ${room.status}`.toLowerCase().includes(query.toLowerCase())), [roomInventory, query])
  const filteredGuests = useMemo(() => guestRows.filter((guest) => `${guest.name} ${guest.email} ${guest.phone}`.toLowerCase().includes(query.toLowerCase())), [guestRows, query])
  const filteredBookings = useMemo(() => bookingRows.filter((booking) => `${booking.guest} ${booking.room} ${booking.status}`.toLowerCase().includes(query.toLowerCase())), [bookingRows, query])

  const addRoom = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const roomInput = { number: String(form.get('number')), type: String(form.get('type')), price: Number(form.get('price')) }
    try {
      const room = roomsApiConnected
        ? await hotelService.createRoom(roomInput)
        : { id: crypto.randomUUID(), ...roomInput, floor: 2, status: 'Available' as const }
      setRoomInventory((current) => [...current, room])
      setDialog(null)
    } catch (error) {
      setRoomsApiMessage(error instanceof Error ? error.message : 'Could not create room.')
    }
  }

  const toggleRoomAvailability = async (room: Room) => {
    const isAvailable = room.status !== 'Available'
    try {
      const updatedRoom = roomsApiConnected
        ? await hotelService.setRoomAvailability(room.number, isAvailable)
        : { ...room, status: isAvailable ? 'Available' as const : 'Unavailable' as const }
      setRoomInventory((current) => current.map((item) => item.id === room.id ? updatedRoom : item))
      setSelectedRoom(updatedRoom)
    } catch (error) {
      setRoomsApiMessage(error instanceof Error ? error.message : 'Could not update room.')
    }
  }
  const createGuest = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const input = { name: String(form.get('name')).trim(), contact: String(form.get('contact')).trim() }
    if (!input.name || !input.contact) return
    try {
      const guest = guestsApiConnected
        ? await hotelService.createGuest(input)
        : { id: crypto.randomUUID(), ...input, email: 'Not provided', phone: input.contact, country: 'Not provided', flag: '', stays: 0, lastStay: '—', since: 'Today', color: 'lavender' }
      setGuestRows((current) => [guest, ...current])
      setDialog(null)
    } catch (error) {
      setGuestsApiMessage(error instanceof Error ? error.message : 'Could not create guest.')
    }
  }

  const createBooking = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const room = rooms.find((item) => item.number === String(form.get('room')))
    const guest = guestRows.find((item) => item.id === String(form.get('guest')))
    if (!room || !guest) return
    const input = { guestId: Number(guest.id), roomNumber: Number(room.number), checkInDate: String(form.get('checkIn')), checkOutDate: String(form.get('checkOut')) }
    try {
      if (bookingsApiConnected) {
        await hotelService.createBooking(input)
        setBookingRows(await hotelService.listBookings())
        setBookingsApiMessage('Booking saved to the database')
      } else {
        setBookingRows((current) => [{ id: `BK-${String(2100 + current.length)}`, guest: guest.name, room: room.number, checkIn: input.checkInDate, checkOut: input.checkOutDate, status: 'Confirmed', total: room.price }, ...current])
      }
      setDialog(null)
    } catch (error) {
      setBookingsApiMessage(error instanceof Error ? error.message : 'Could not create booking.')
    }
  }

  const cancelBooking = async (id: string) => {
    const booking = bookingRows.find((item) => item.id === id)
    if (!booking) return
    try {
      if (bookingsApiConnected && booking.apiId) {
        await hotelService.cancelBooking(booking.apiId)
        setBookingRows(await hotelService.listBookings())
        setBookingsApiMessage('Cancellation saved to the database')
      } else {
        setBookingRows((current) => current.map((item) => item.id === id ? { ...item, status: 'Cancelled' } : item))
      }
    } catch (error) {
      setBookingsApiMessage(error instanceof Error ? error.message : 'Could not cancel booking.')
    }
  }

  return <div className="shell">
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <div className="brand"><span className="brand-mark"><Sparkles size={17} /></span><span>haven<span className="brand-light">stay</span></span></div>
      <div className="property-switch"><span className="property-avatar">H</span><span><b>Harbour House</b><small>Adelaide, Australia</small></span><ChevronDown size={15} /></div>
      <span className="nav-label">WORKSPACE</span>
      <nav>{navItems.map(({ name, icon: Icon }) => <button key={name} className={`nav-item ${page === name ? 'active' : ''}`} onClick={() => { setPage(name); setMobileNav(false); setQuery('') }}><Icon size={18} /><span>{name}</span>{name === 'Bookings' && <span className="nav-count">6</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={17} /></div><b>Need a hand?</b><p>Visit the help centre for quick answers.</p><button onClick={() => alert('Help centre is a mock action.')}>Open help centre <ChevronRight size={14} /></button></div><button className="user-card"><span className="avatar avatar-user">EM</span><span><b>Emma Morgan</b><small>Property manager</small></span><Ellipsis size={18} /></button></div>
    </aside>
    {mobileNav && <button className="scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation" />}
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu icon-button" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu size={20} /></button><div className="breadcrumb">Harbour House <ChevronRight size={14} /> <b>{page}</b></div><div className="top-actions"><div className="date-chip"><CalendarDays size={15} /> Mon, 16 Nov 2026</div><button className="icon-button notification" aria-label="Notifications"><Bell size={18} /><i /></button><span className="avatar avatar-user top-avatar">EM</span></div></header>
      <div className="content">
        {page === 'Dashboard' && <Dashboard rooms={rooms} bookings={bookingRows} guests={guestRows} setPage={setPage} />}
        {page === 'Rooms' && <RoomsPage rooms={filteredRooms} query={query} setQuery={setQuery} onAdd={() => setDialog('room')} onView={setSelectedRoom} apiMessage={roomsApiMessage} apiConnected={roomsApiConnected} />}
        {page === 'Guests' && <GuestsPage data={filteredGuests} query={query} setQuery={setQuery} onView={(guest) => { setSelectedGuest(guest); setDialog('guest') }} onAdd={() => setDialog('newGuest')} apiMessage={guestsApiMessage} apiConnected={guestsApiConnected} />}
        {page === 'Bookings' && <BookingsPage data={filteredBookings} query={query} setQuery={setQuery} onAdd={() => setDialog('booking')} onCancel={(id) => void cancelBooking(id)} apiMessage={bookingsApiMessage} apiConnected={bookingsApiConnected} />}
      </div>
    </main>
    {dialog === 'room' && <Modal title="Add a room" onClose={() => setDialog(null)}><form className="form-grid" onSubmit={addRoom}><label>Room number<input required name="number" placeholder="e.g. 208" /></label><label>Room type<select name="type"><option>Deluxe King</option><option>Classic Queen</option><option>Harbour Suite</option><option>Twin Room</option></select></label><label>Price per night<input required name="price" type="number" min="1" placeholder="220" /></label><div className="form-actions"><button type="button" className="button secondary" onClick={() => setDialog(null)}>Cancel</button><button className="button primary"><Plus size={15} /> Add room</button></div></form></Modal>}
    {dialog === 'booking' && <Modal title="Create a booking" onClose={() => setDialog(null)}><form className="form-grid" onSubmit={createBooking}><label>Guest<select name="guest" required>{guestRows.map((guest) => <option key={guest.id} value={guest.id}>{guest.name}</option>)}</select></label><label>Room<select name="room" required>{rooms.filter((room) => room.status === 'Available').map((room) => <option key={room.id} value={room.number}>{room.number}</option>)}</select></label><label>Check-in<input required name="checkIn" type="date" /></label><label>Check-out<input required name="checkOut" type="date" /></label>{(guestRows.length === 0 || rooms.every((room) => room.status !== 'Available')) && <p className="muted-copy">Add a guest and an available room before creating a booking.</p>}<div className="form-actions"><button type="button" className="button secondary" onClick={() => setDialog(null)}>Cancel</button><button className="button primary" disabled={!guestRows.length || !rooms.some((room) => room.status === 'Available')}><Plus size={15} /> Create booking</button></div></form></Modal>}
    {dialog === 'newGuest' && <Modal title="Add a guest" onClose={() => setDialog(null)}><form className="form-grid" onSubmit={createGuest}><label>Guest name<input required name="name" placeholder="Full name" /></label><label>Contact<input required name="contact" placeholder="Phone or email" /></label><div className="form-actions"><button type="button" className="button secondary" onClick={() => setDialog(null)}>Cancel</button><button className="button primary"><Plus size={15} /> Add guest</button></div></form></Modal>}
    {dialog === 'guest' && selectedGuest && <Modal title="Guest profile" onClose={() => setDialog(null)}><GuestProfile guest={selectedGuest} bookings={bookingRows} /></Modal>}
    {selectedRoom && <Modal title={`Room ${selectedRoom.number}`} onClose={() => setSelectedRoom(null)}><div className="room-detail"><div className="room-detail-art"><BedDouble size={44} /></div><div className="detail-row"><span>Room type</span><b>{selectedRoom.type}</b></div><div className="detail-row"><span>Floor</span><b>{selectedRoom.floor ?? 'Not provided'}</b></div><div className="detail-row"><span>Rate per night</span><b>{money(selectedRoom.price)}</b></div><div className="detail-row"><span>Current status</span><Status value={selectedRoom.status} /></div><button className="button primary full" onClick={() => void toggleRoomAvailability(selectedRoom)}>{selectedRoom.status === 'Available' ? 'Mark unavailable' : 'Mark available'}</button></div></Modal>}
  </div>
}

function PageHeading({ eyebrow, title, subtitle, children }: { eyebrow: string; title: string; subtitle: string; children?: React.ReactNode }) { return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div><div className="heading-actions">{children}</div></div> }
function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) { return <label className="search-box"><Search size={16} /><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />{value && <button onClick={() => onChange('')} aria-label="Clear search"><X size={14} /></button>}</label> }
function Status({ value }: { value: string }) { return <span className={`status ${statusClass[value] ?? 'muted'}`}><i />{value}</span> }
function Avatar({ name, color = 'lavender' }: { name: string; color?: string }) { return <span className={`avatar ${color}`}>{initials(name)}</span> }
function StatCard({ label, value, note, trend, icon: Icon, color }: { label: string; value: string; note: string; trend?: string; icon: typeof BedDouble; color: string }) { return <article className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon ${color}`}><Icon size={17} /></span></div><div className="stat-value">{value}</div><div className="stat-note">{trend && <span className="trend"><ArrowUpRight size={13} />{trend}</span>}{note}</div></article> }

function Dashboard({ rooms, bookings, guests, setPage }: { rooms: Room[]; bookings: Booking[]; guests: Guest[]; setPage: (page: Page) => void }) {
  const occupied = rooms.filter((room) => room.status === 'Occupied').length
  const active = bookings.filter((booking) => booking.status === 'Confirmed' || booking.status === 'Checked in').length
  return <><PageHeading eyebrow="MONDAY, 16 NOVEMBER 2026" title="Good morning, Emma" subtitle="Here’s what’s happening at your property today."><button className="button secondary" onClick={() => setPage('Bookings')}><CalendarDays size={16} /> View calendar</button><button className="button primary" onClick={() => setPage('Bookings')}><Plus size={16} /> New booking</button></PageHeading>
    <div className="welcome-strip"><div className="welcome-symbol"><Sparkles size={19} /></div><div><b>Your property is looking good</b><span>Everything is on track for a smooth day at Harbour House.</span></div><div className="welcome-weather"><span>☀</span><b>22°</b><small>Adelaide</small></div></div>
    <section className="stats-grid"><StatCard label="Total rooms" value={String(rooms.length).padStart(2, '0')} note="Across 4 room types" icon={BedDouble} color="purple" /><StatCard label="Occupancy rate" value={`${Math.round(occupied / rooms.length * 100)}%`} trend="8.2%" note=" vs last month" icon={Activity} color="blue" /><StatCard label="Active bookings" value={String(active).padStart(2, '0')} trend="12.5%" note=" vs last month" icon={CalendarDays} color="green" /><StatCard label="Today's arrivals" value="04" note="2 expected before noon" icon={ArrowDownRight} color="amber" /></section>
    <section className="dashboard-grid"><article className="panel occupancy-panel"><div className="panel-heading"><div><h2>Occupancy overview</h2><p>Room occupancy over the past week</p></div><button className="select-chip">This week <ChevronDown size={14} /></button></div><div className="occupancy-summary"><b>78<span>%</span></b><span className="trend"><ArrowUpRight size={13} /> 6.4%</span><small>compared with last week</small></div><div className="chart-wrap"><div className="chart-y"><span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0%</span></div><div className="chart"><div className="chart-grid"><i /><i /><i /><i /><i /></div><svg viewBox="0 0 700 190" preserveAspectRatio="none" aria-label="Weekly occupancy chart"><defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#7771df" stopOpacity=".22"/><stop offset="100%" stopColor="#7771df" stopOpacity="0"/></linearGradient></defs><path className="chart-fill" d="M0,106 C45,93 50,119 98,89 S148,90 194,78 S242,102 292,63 S342,80 390,51 S446,67 488,37 S538,61 586,29 S646,46 700,17 L700,190 L0,190 Z"/><path className="chart-line" d="M0,106 C45,93 50,119 98,89 S148,90 194,78 S242,102 292,63 S342,80 390,51 S446,67 488,37 S538,61 586,29 S646,46 700,17"/></svg><div className="chart-x"><span>Tue, 10</span><span>Wed, 11</span><span>Thu, 12</span><span>Fri, 13</span><span>Sat, 14</span><span>Sun, 15</span><span>Mon, 16</span></div></div></div></article>
    <article className="panel arrivals-panel"><div className="panel-heading"><div><h2>Today at a glance</h2><p>Monday, 16 November</p></div><button className="icon-button"><Ellipsis size={19} /></button></div><div className="schedule-group"><div className="schedule-label"><span className="schedule-dot green-dot" />CHECK-INS <b>04</b><span className="schedule-rule" /></div>{bookings.filter((booking) => booking.status === 'Confirmed').slice(0, 2).map((booking) => <div className="schedule-item" key={booking.id}><Avatar name={booking.guest} /><div><b>{booking.guest}</b><small>Room {booking.room} · {booking.checkIn}</small></div><span className="schedule-time">{booking.arrival}</span></div>)}</div><div className="schedule-group"><div className="schedule-label"><span className="schedule-dot amber-dot" />CHECK-OUTS <b>02</b><span className="schedule-rule" /></div>{guests.slice(3, 5).map((guest, index) => <div className="schedule-item" key={guest.id}><Avatar name={guest.name} color={index ? 'peach' : 'mint'} /><div><b>{guest.name}</b><small>Room {index ? '214' : '106'} · Check-out</small></div><span className="schedule-time">11:00 am</span></div>)}</div><button className="text-link" onClick={() => setPage('Bookings')}>View all arrivals <ChevronRight size={14} /></button></article></section>
    <section className="panel recent-panel"><div className="panel-heading"><div><h2>Recent bookings</h2><p>Your latest reservation activity</p></div><button className="text-link" onClick={() => setPage('Bookings')}>All bookings <ChevronRight size={14} /></button></div><BookingTable data={bookings.slice(0, 4)} compact /></section>
  </>
}

function RoomsPage({ rooms, query, setQuery, onAdd, onView, apiMessage, apiConnected }: { rooms: Room[]; query: string; setQuery: (value: string) => void; onAdd: () => void; onView: (room: Room) => void; apiMessage: string; apiConnected: boolean }) {
 const [filter, setFilter] = useState('All rooms')
 const visible = filter === 'All rooms' ? rooms : rooms.filter((room) => room.status === filter)
 return <><PageHeading eyebrow="PROPERTY MANAGEMENT" title="Rooms" subtitle="Manage your room inventory, rates and availability."><button className="button primary" onClick={onAdd}><Plus size={16} /> Add room</button></PageHeading><div className={`api-notice ${apiConnected ? 'connected' : 'offline'}`}><i />{apiMessage}</div><section className="stats-grid room-stats"><StatCard label="Total rooms" value={String(rooms.length).padStart(2, '0')} note={apiConnected ? 'From Rooms API' : 'Sample inventory'} icon={BedDouble} color="purple"/><StatCard label={apiConnected ? 'Unavailable' : 'Occupied'} value={String(rooms.filter((room) => apiConnected ? room.status === 'Unavailable' : room.status === 'Occupied').length).padStart(2, '0')} note={apiConnected ? 'Marked unavailable' : 'Currently checked in'} icon={UserRound} color="blue"/><StatCard label="Available" value={String(rooms.filter((room) => room.status === 'Available').length).padStart(2, '0')} note="Ready for guests" icon={Check} color="green"/><StatCard label="Needs attention" value={String(rooms.filter((room) => room.status === 'Cleaning' || room.status === 'Maintenance').length).padStart(2, '0')} note="Cleaning or maintenance" icon={Settings2} color="amber"/></section><section className="panel table-panel"><div className="table-toolbar"><SearchBox value={query} onChange={setQuery} placeholder="Search room number or type..."/><div className="filter-pills">{['All rooms','Available','Unavailable','Occupied','Cleaning','Maintenance'].map((item) => <button key={item} onClick={() => setFilter(item)} className={filter === item ? 'selected' : ''}>{item === 'All rooms' ? '' : <i className={`filter-dot ${statusClass[item]}`} />}{item}</button>)}</div></div><div className="table-scroll"><table><thead><tr><th>ROOM</th><th>ROOM TYPE</th><th>FLOOR</th><th>PRICE / NIGHT</th><th>STATUS</th><th /></tr></thead><tbody>{visible.map((room) => <tr key={room.id} onClick={() => onView(room)} className="clickable-row"><td><b className="room-number">{room.number}</b></td><td><span className="room-type"><span className="type-icon"><BedDouble size={15}/></span>{room.type}</span></td><td>{room.floor ? `${room.floor} floor` : '—'}</td><td><b>{money(room.price)}</b></td><td><Status value={room.status}/></td><td><button className="icon-button tiny"><Ellipsis size={17}/></button></td></tr>)}</tbody></table>{visible.length === 0 && <EmptyState title="No rooms found" subtitle="Try a different search or status filter."/>}</div><div className="table-footer">Showing <b>{visible.length}</b> of <b>{rooms.length}</b> rooms <div className="pager"><button className="icon-button tiny"><ChevronLeft size={15}/></button><button className="page-current">1</button><button className="icon-button tiny"><ChevronRight size={15}/></button></div></div></section></>
}

function GuestsPage({ data, query, setQuery, onView, onAdd, apiMessage, apiConnected }: { data: Guest[]; query: string; setQuery: (value: string) => void; onView: (guest: Guest) => void; onAdd: () => void; apiMessage: string; apiConnected: boolean }) { return <><PageHeading eyebrow="PEOPLE & RELATIONSHIPS" title="Guests" subtitle="Get to know your guests and make every stay memorable."><button className="button secondary" onClick={() => alert('Guest export is a mock action.')}><ArrowDownRight size={16}/> Export</button><button className="button primary" onClick={onAdd}><Plus size={16}/> Add guest</button></PageHeading><div className={`api-notice ${apiConnected ? 'connected' : 'offline'}`}><i />{apiMessage}</div><div className="guest-stats"><div><span>All guests</span><b>{data.length}</b><small>Guest records</small></div><div><span>Returning guests</span><b>{data.filter((guest) => guest.stays > 1).length}</b><small>More than one stay</small></div><div><span>Arriving today</span><b>—</b><small>Not yet calculated</small></div></div><section className="panel table-panel"><div className="table-toolbar"><SearchBox value={query} onChange={setQuery} placeholder="Search guests by name, email or phone..."/><button className="button secondary small-button" onClick={() => alert('Guest filters are a mock interaction.')}><Settings2 size={15}/> Filters</button></div><div className="table-scroll"><table><thead><tr><th>GUEST</th><th>CONTACT</th><th>COUNTRY</th><th>STAYS</th><th>LAST STAY</th><th /></tr></thead><tbody>{data.map((guest) => <tr key={guest.id} className="clickable-row" onClick={() => onView(guest)}><td><span className="guest-cell"><Avatar name={guest.name} color={guest.color}/><span><b>{guest.name}</b><small>Guest since {guest.since}</small></span></span></td><td><span>{guest.email}</span><small className="subline">{guest.phone}</small></td><td><span className="country-cell">{guest.flag} &nbsp;{guest.country}</span></td><td><b>{guest.stays}</b></td><td>{guest.lastStay}</td><td><button className="icon-button tiny"><Ellipsis size={17}/></button></td></tr>)}</tbody></table>{data.length === 0 && <EmptyState title="No guests found" subtitle="Add a guest to start taking bookings."/>}</div><div className="table-footer">Showing <b>{data.length}</b> guests <div className="pager"><button className="icon-button tiny"><ChevronLeft size={15}/></button><button className="page-current">1</button><button className="icon-button tiny"><ChevronRight size={15}/></button></div></div></section></> }

function BookingsPage({ data, query, setQuery, onAdd, onCancel, apiMessage, apiConnected }: { data: Booking[]; query: string; setQuery: (value: string) => void; onAdd: () => void; onCancel: (id: string) => void; apiMessage: string; apiConnected: boolean }) { const [filter, setFilter] = useState('All bookings'); const visible = data.filter((item) => filter === 'All bookings' || item.status === filter); return <><PageHeading eyebrow="RESERVATIONS" title="Bookings" subtitle="Keep track of reservations, guest stays and upcoming arrivals."><button className="button primary" onClick={onAdd}><Plus size={16}/> Create booking</button></PageHeading><div className={`api-notice ${apiConnected ? 'connected' : 'offline'}`}><i />{apiMessage}</div><div className="booking-summary"><div><span>All bookings</span><b>{data.length}</b><small>All records</small></div><div><span>Confirmed</span><b>{data.filter((booking) => booking.status === 'Confirmed').length}</b><small>Active reservations</small></div><div><span>Checked in</span><b>{data.filter((booking) => booking.status === 'Checked in').length}</b><small>Currently staying</small></div><div><span>Cancelled</span><b>{data.filter((booking) => booking.status === 'Cancelled').length}</b><small>Retained history</small></div></div><section className="panel table-panel"><div className="table-toolbar bookings-toolbar"><div className="filter-pills">{['All bookings','Confirmed','Checked in','Pending','Cancelled'].map((item) => <button key={item} onClick={() => setFilter(item)} className={filter === item ? 'selected' : ''}>{item}</button>)}</div><SearchBox value={query} onChange={setQuery} placeholder="Search guest or room..."/></div><div className="table-scroll"><table><thead><tr><th>BOOKING</th><th>GUEST</th><th>ROOM</th><th>CHECK-IN</th><th>CHECK-OUT</th><th>STATUS</th><th>TOTAL</th><th /></tr></thead><tbody>{visible.map((booking) => <tr key={booking.id}><td><b className="booking-id">{booking.id}</b></td><td><span className="guest-cell"><Avatar name={booking.guest}/><b>{booking.guest}</b></span></td><td>Room {booking.room}</td><td>{booking.checkIn}</td><td>{booking.checkOut}</td><td><Status value={booking.status}/></td><td><b>{money(booking.total)}</b></td><td>{booking.status !== 'Cancelled' && <button className="cancel-link" onClick={() => onCancel(booking.id)}>Cancel</button>}</td></tr>)}</tbody></table>{visible.length === 0 && <EmptyState title="No bookings found" subtitle="Try a different search or create a booking."/>}</div><div className="table-footer">Showing <b>{visible.length}</b> bookings <div className="pager"><button className="icon-button tiny"><ChevronLeft size={15}/></button><button className="page-current">1</button><button className="icon-button tiny"><ChevronRight size={15}/></button></div></div></section></> }

function BookingTable({ data, compact = false }: { data: Booking[]; compact?: boolean }) { return <div className="table-scroll"><table className={compact ? 'compact-table' : ''}><thead><tr><th>BOOKING</th><th>GUEST</th><th>ROOM</th><th>CHECK-IN</th><th>CHECK-OUT</th><th>STATUS</th>{!compact && <th>TOTAL</th>}</tr></thead><tbody>{data.map((booking) => <tr key={booking.id}><td><b className="booking-id">{booking.id}</b></td><td><span className="guest-cell"><Avatar name={booking.guest}/><b>{booking.guest}</b></span></td><td>Room {booking.room}</td><td>{booking.checkIn}</td><td>{booking.checkOut}</td><td><Status value={booking.status}/></td>{!compact && <td><b>{money(booking.total)}</b></td>}</tr>)}</tbody></table></div> }
function EmptyState({ title, subtitle }: { title: string; subtitle: string }) { return <div className="empty-state"><Search size={21}/><b>{title}</b><span>{subtitle}</span></div> }
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) { return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="modal"><div className="modal-heading"><div><span className="eyebrow">HAVENSTAY</span><h2>{title}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={19}/></button></div>{children}</section></div> }
function GuestProfile({ guest, bookings }: { guest: Guest; bookings: Booking[] }) { const stays = bookings.filter((booking) => booking.guest === guest.name); return <div className="guest-profile"><div className="profile-hero"><Avatar name={guest.name} color={guest.color}/><div><h3>{guest.name}</h3><span>Guest since {guest.since}</span></div></div><div className="detail-row"><span>Email</span><b>{guest.email}</b></div><div className="detail-row"><span>Phone</span><b>{guest.phone}</b></div><div className="detail-row"><span>Country</span><b>{guest.flag} {guest.country}</b></div><h3 className="history-title">Booking history</h3>{stays.length ? stays.map((booking) => <div className="history-row" key={booking.id}><span><b>{booking.id}</b><small>Room {booking.room} · {booking.checkIn} — {booking.checkOut}</small></span><Status value={booking.status}/></div>) : <p className="muted-copy">No booking history in this sample.</p>}</div> }

export default App
