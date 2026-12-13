
import { useEffect, useState } from 'react'
import { registerUser, loginUser } from './api/auth'
import {
  getEvents,
  bookEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  addSeats
} from './api/events'
import { getMyBookings, getAllBookings, cancelBooking } from './api/bookings'
import './App.css'

const API_BASE_URL = 'https://eventify-q36b.onrender.com'
function App() {
  
  const [screen, setScreen] = useState(() => {
  const hasSession = localStorage.getItem('eventifyToken') &&
    localStorage.getItem('eventifyUser')

  if (!hasSession) return 'landing'

  const savedScreen = localStorage.getItem('eventifyScreen')

  return ['city', 'events', 'bookings', 'eventDetails'].includes(savedScreen)
    ? savedScreen
    : 'city'
})
  const [isRegister, setIsRegister] = useState(true)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('eventifyUser')) || null
    } catch {
      return null
    }
  })

  const [selectedCity, setSelectedCity] = useState(
  () => localStorage.getItem('eventifyCity') || ''
)
  const [events, setEvents] = useState([])
  const [allBookings, setAllBookings] = useState([])
  const [selectedEvent, setSelectedEvent] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem('eventifySelectedEvent')) || null
  } catch {
    return null
  }
})
  const [bookings, setBookings] = useState([])
  const [eventsLoading, setEventsLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [filters, setFilters] = useState({
    name: '',
    category: '',
    minPrice: '',
    maxPrice: ''
  })

  const emptyEvent = {
    event_code: '',
     name: '',
    venue: '',
    city: '',
    category: '',
    date: '',
    price: '',
    available_seats: ''
  }

  const [eventForm, setEventForm] = useState(emptyEvent)
  const [editingId, setEditingId] = useState(null)
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')

  const isAdmin = user?.role === 'admin'


// Detect the dominant colour in each event poster and apply it to its ticket.
function applyPosterColor(event) {
  const img = event.currentTarget

  try {
    const canvas = document.createElement('canvas')
    canvas.width = 32
    canvas.height = 32

    const context = canvas.getContext('2d')
    context.drawImage(img, 0, 0, 32, 32)

    const pixels = context.getImageData(0, 0, 32, 32).data
    const colors = {}

    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] < 128) continue

      const r = Math.round(pixels[i] / 32) * 32
      const g = Math.round(pixels[i + 1] / 32) * 32
      const b = Math.round(pixels[i + 2] / 32) * 32
      const key = `${r},${g},${b}`
      colors[key] = (colors[key] || 0) + 1
    }

    const dominant = Object.entries(colors).sort((a, b) => b[1] - a[1])[0]
    if (!dominant) return

    const [r, g, b] = dominant[0].split(',').map(Number)
    const ticket = img.closest('.ticket-card')
    ticket?.style.setProperty('--poster-color', `rgb(${r}, ${g}, ${b})`)

    const brightness = (r * 299 + g * 587 + b * 114) / 1000
    ticket?.style.setProperty(
      '--poster-ink',
      brightness > 155 ? '#211729' : '#ffffff'
    )
  } catch (error) {
    console.warn('Could not detect event poster colour. Check image CORS settings.', error)
  }
}

 useEffect(() => {
  if (screen === 'events' && selectedCity) {
    loadEvents()
  }

  if (screen === 'bookings') {
    getMyBookings()
      .then(data => setBookings(data))
      .catch(err => setError(err.message))
  }
}, [screen, selectedCity])
useEffect(() => {
  if (!user || !localStorage.getItem('eventifyToken')) {
    localStorage.removeItem('eventifyScreen')
    return
  }

  localStorage.setItem('eventifyScreen', screen)

  if (selectedCity) {
    localStorage.setItem('eventifyCity', selectedCity)
  } else {
    localStorage.removeItem('eventifyCity')
  }

  if (selectedEvent) {
    localStorage.setItem(
      'eventifySelectedEvent',
      JSON.stringify(selectedEvent)
    )
  } else {
    localStorage.removeItem('eventifySelectedEvent')
  }
}, [screen, selectedCity, selectedEvent, user])

  async function loadEvents(searchFilters = filters) {
    setEventsLoading(true)
    setError('')

    try {
      const data = await getEvents(selectedCity, searchFilters)
      setEvents(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setEventsLoading(false)
    }
  }
  async function loadAllBookings() {
  try {
    const data = await getAllBookings()
    setAllBookings(data)
  } catch (err) {
    setError(err.message)
  }
}

  async function handleAuthSubmit(e) {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      if (isRegister) {
        await registerUser(name, email, password)
        setMessage('Account created! Please log in.')
        setIsRegister(false)
        setPassword('')
      } else {
        const data = await loginUser(email, password)
localStorage.setItem('eventifyToken', data.token)
        localStorage.setItem('eventifyUser', JSON.stringify(data.user))

        setUser(data.user)
        setScreen('city')
      }
    } catch (err) {
      setMessage(err.message)
    } finally {
      setLoading(false)
    }
  }

  function updateFilter(e) {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    })
  }

  async function handleBooking(event) {
     const quantity = Number(
      window.prompt(
        `How many tickets would you like to book? Available: ${event.available_seats}`
      )
    )

    if (!Number.isInteger(quantity) || quantity < 1) {
      return
    }

    try {
      const result = await bookEvent(event.id, quantity)
      setNotice(result.message || 'Booking successful!')
      await loadEvents()
   } catch (err) {
  setNotice('')
  setError(err.message)
}
  }

  async function loadBookings() {
    setError('')
    setNotice('')

    try {
      const data = await getMyBookings()
      setBookings(data)
      setScreen('bookings')
    } catch (err) {
      setError(err.message)
    }
  }
   async function handleCancellation(bookingId) {
    if (!window.confirm('Are you sure you want to cncel this booking?')) {
      return
    }

    try {
      const result = await cancelBooking(bookingId)
      setNotice(result.message || 'Booking cancelled.')
      await loadBookings()
    } catch (err) {
  setError(err.message)
}
  }

  function handleEventFormChange(e) {
    setEventForm({
      ...eventForm,
      [e.target.name]: e.target.value
    })
  }

  function handleImageChange(e) {
    const file = e.target.files[0]
if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setNotice('Please select a JPG, PNG or WEBP image.')
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setNotice('Image must be smaller than 5 MB.')
      e.target.value = ''
      return
    }

    setSelectedImage(file)
    setImagePreview(URL.createObjectURL(file))
    setNotice('')
  }

  function startEditing(event) {
    setEditingId(event.id)
    setSelectedImage(null)
    setImagePreview(
      event.image_url ? `${API_BASE_URL}${event.image_url}` : ''
    )
   setEventForm({
      event_code: event.event_code || '',
      name: event.name || '',
      venue: event.venue || '',
      city: event.city || '',
      category: event.category || '',
      date: event.date ? event.date.slice(0, 16) : '',
      price: event.price,
      available_seats: event.available_seats
    })

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function resetEventForm() {
    setEventForm(emptyEvent)
    setEditingId(null)
    setSelectedImage(null)
    setImagePreview('')
  }

  async function handleEventSubmit(e) {
    e.preventDefault()
    setNotice('')

    const payload = {
      ...eventForm,
        price: Number(eventForm.price),
      available_seats: Number(eventForm.available_seats),
      image: selectedImage
    }

    try {
      if (editingId) {
        await updateEvent(editingId, payload)
        setNotice('Event updated successfully.')
      } else {
        await createEvent(payload)
        setNotice('Event created successfully.')
      }

      resetEventForm()
      await loadEvents()
    } catch (err) {
      setNotice(err.message)
    }
  }

  async function handleDelete(eventId) {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return
    }

    try {
        const result = await deleteEvent(eventId)
      setNotice(result.message || 'Event deleted.')
      await loadEvents()
    } catch (err) {
      setNotice(err.message)
    }
  }

  async function handleAddSeats(eventId) {
    const quantity = Number(window.prompt('How many additional seats?'))

    if (!Number.isInteger(quantity) || quantity < 1) {
      return
    }

    try {
      const result = await addSeats(eventId, quantity)
      setNotice(result.message || 'Seats added.')
      await loadEvents()
    } catch (err) {
      setNotice(err.message)
    }
  }

  function logout() {
    localStorage.removeItem('eventifyScreen')
localStorage.removeItem('eventifyCity')
localStorage.removeItem('eventifySelectedEvent')
    localStorage.removeItem('eventifyToken')
    localStorage.removeItem('eventifyUser')
    setUser(null)
    setSelectedCity('')
    setEvents([])
    setBookings([])
    setNotice('')
    setScreen('landing')
  }

  function openAuth(register) {
    setIsRegister(register)
    setMessage('')
    setScreen('auth')
  }

  function openEvents(city = selectedCity) {
    setSelectedCity(city)
    setScreen('events')
  }

  function openEventDetails(event) {
    setSelectedEvent(event)
    setScreen('eventDetails')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function formatDate(date) {
    return new Date(date).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    })
  }

  
  if (screen === 'landing') {
    return (
      <div className="eventify">
        <main className="landing-page">

          <nav className="navbar">
            <a className="brand" href="/">eventify<span>✳</span></a>

            <div className="nav-center">
              DISCOVER EXPERIENCES
            </div>

            <div className="hero-buttons">
              <button
                className="nav-login"
                onClick={() => openAuth(true)}
              >
                Register ↗
              </button>

              <button
                className="nav-login"
                onClick={() => openAuth(false)}
              >
                Log in ↗
              </button>
            </div>
  </nav>

          <section className="landing-hero">
            <div className="hero-copy">
              <div className="hero-label">
                <span className="label-dot"></span>
                DISCOVER. EXPLORE. EXPERIENCE.
              </div>

              <h1>
                Every event.<br />
                Every moment.<br />
                <em>One place.</em>
              </h1>

              <p className="hero-description">
                Discover concerts, sports, workshops, festivals,
                comedy shows, art exhibitions and more. Find
                experiences worth remembering and book your
                tickets effortlessly.
              </p>
               <div className="hero-buttons">
                <button
                  className="primary-btn"
                  onClick={() => openAuth(true)}
                >
                  Explore Events <span>↗</span>
                </button>

                <span className="hero-caption">
                  YOUR CITY. YOUR EXPERIENCES.
                </span>
              </div>

              <div className="hero-footer-note">
                <span>01 / 04</span>
                <span className="footer-line"></span>
                <span>EXPERIENCES WAITING TO BE DISCOVERED</span>
              </div>
            </div>

            <div className="hero-visual">
              <div className="visual-image"></div>
              <div className="image-shade"></div>

              <div className="image-top-tag">
                ✳ SOMETHING FOR EVERYONE
              </div>

              <div className="floating-event-card">
                <div className="event-card-top">
                  <span>DISCOVER SOMETHING NEW</span>
                  <span className="event-card-icon">↗</span>
                </div>

                <h3>
                  Find your<br />
                  <em>next experience.</em>
                </h3>

                <div className="event-card-bottom">
                  <span>SPORTS · MUSIC · ART · MORE</span>
                  <span className="card-dot"></span>
                </div>
              </div>

              <div className="visual-side-note">
                COLLECT MOMENTS, NOT THINGS
              </div>
            </div>
          </section>

          <div className="landing-bottom">
            <span>ALL YOUR EXPERIENCES IN ONE PLACE</span>
            <span>DISCOVER. BOOK. ENJOY. ✳</span>
          </div>
        </main>
      </div>
    )
  }

  // LOGIN AND REGISTRATION
  if (screen === 'auth') {
    return (
      <main className="auth-screen">
        <nav className="navbar">
          <a
           className="brand"
            href="/"
            onClick={(e) => {
              e.preventDefault()
              setScreen('landing')
            }}
          >
            eventify<span>✳</span>
          </a>

          <button
            className="back-link"
            onClick={() => setScreen('landing')}
          >
            ← Back to home
          </button>
        </nav>

        <div className="auth-content">
          <span className="eyebrow">
            YOUR NEXT CHAPTER STARTS HERE
          </span>

          <h1>
            {isRegister ? 'Come on in.' : 'Lovely to see you again.'}
          </h1>

          <p>
            {isRegister
              ? 'Create an account and start collecting unforgettable experiences.'
              : 'Sign in and pick up where the good times left off.'}
          </p>

          <form className="auth-card" onSubmit={handleAuthSubmit}>
            {isRegister && (
              <label>
                Full name
                <input
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>
            )}

            <label>
              Email address
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
            </label>

            <button
              className="auth-submit"
              type="submit"
              disabled={loading}
               >
              {loading
                ? 'Please wait...'
                : isRegister
                  ? 'Create my account ↗'
                  : 'Log in ↗'}
            </button>

            {message && (
              <p className="auth-message">{message}</p>
            )}

            <p className="auth-switch">
              {isRegister
                ? 'Already have an account?'
                : 'New to Eventify?'}{' '}

              <button
                type="button"
                onClick={() => {
                  setIsRegister(!isRegister)
                  setMessage('')
                }}
              >
                {isRegister ? 'Log in' : 'Sign up'}
              </button>
            </p>
          </form>
        </div>
      </main>
    )
  }

  // CITY SELECTION
  if (screen === 'city') {
    return (
      <main className="city-screen">
        <h1>Where are you heading?</h1>
        <p>Choose your city to discover experiences around you.</p>

        <div className="city-options">
          {[
            'Bhopal',
            'Mumbai',
            'Delhi',
            'Pune',
            'Bengaluru',
            'Ahmedabad'
          ].map(city => (
            <button
              key={city}
              className={`city-card ${
                selectedCity === city ? 'selected' : ''
              }`}
              onClick={() => setSelectedCity(city)}
            >
              {city}
            </button>
          ))}
        </div>

        {selectedCity && (
           <button
            className="primary-btn"
            onClick={() => openEvents()}
          >
            Explore events in {selectedCity} ↗
          </button>
        )}

        <button className="back-link" onClick={logout}>
          Log out
        </button>
      </main>
    )
  }

  // MY BOOKINGS
  if (screen === 'bookings') {
    return (
      <main className="city-screen content-screen bookings-screen">
        <nav className="feature-nav">
          <span className="brand">eventify<span>✳</span></span>

          <button onClick={() => openEvents()}>
            Back to events
          </button>

          <button onClick={logout}>Log out</button>
        </nav>

        <header className="section-heading">
          <span className="eyebrow">YOUR EVENT COLLECTION</span>
          <h1>My Bookings</h1>
          <p>Your tickets and event plans, all in one place.</p>
        </header>

        {notice && <p className="notice-message">{notice}</p>}
        {error && <p className="error-message">{error}</p>}

        {bookings.length === 0 ? (
          <div className="empty-state">
            <h2>No bookings yet</h2>
            <p>When you book an event, your ticket will appear here.</p>
            <button className="primary-btn" onClick={() => openEvents()}>
              Explore events
            </button>
          </div>
        ) : (
          <div className="tickets-list">
            {bookings.map(booking => (
              <article className="ticket-card" key={booking.id}>
                <div className="ticket-poster-wrap">
                  {booking.image_url ? (
                    <img
                      className="ticket-poster"
                      crossOrigin="anonymous"
                      onLoad={applyPosterColor}
                      src={`${API_BASE_URL}${booking.image_url}`}
                      alt={`${booking.event_name} event poster`}
                    />
                  ) : (
                    <div className="ticket-poster-placeholder">
                      <span>eventify</span>
                      <strong>{booking.event_name}</strong>
                      <small>YOUR EVENT TICKET</small>
                    </div>
                  )}
                </div>

                <div className="ticket-main-info">
                  <div className="ticket-brand-line">
                    <span className="ticket-brand">✳ eventify</span>
                    <span className={`booking-status ${booking.status === 'cancelled' ? 'is-cancelled' : 'is-confirmed'}`}>
                      {booking.status === 'cancelled' ? 'Cancelled' : 'Confirmed'}
                    </span>
                  </div>

                  <h2>{booking.event_name}</h2>
                  <p className="ticket-location">{booking.venue}{booking.city ? `, ${booking.city}` : ''}</p>
                  <p className="ticket-date">{formatDate(booking.date)}</p>
  <div className="ticket-divider"></div>
                  <p className="booking-reference">Booking ID: <strong>#{booking.id}</strong></p>
                  <div className="ticket-summary">
                    <span>Quantity: <strong>{booking.quantity}</strong></span>
                    <span>Total paid: <strong>₹{Number(booking.total_price).toLocaleString('en-IN')}</strong></span>
                  </div>

                  {booking.status !== 'cancelled' && new Date(booking.date) > new Date() && (
                    <button
                      className="secondary-btn cancel-ticket-btn"
                      onClick={() => handleCancellation(booking.id)}
                    >
                      Cancel booking
                    </button>
                  )}
                </div>

                <aside className="ticket-stub">
                  <span className="stub-label">ADMIT</span>
                  <strong>{booking.quantity}</strong>
                  <span className="stub-caption">{Number(booking.quantity) === 1 ? 'TICKET' : 'TICKETS'}</span>
                  <div className="stub-decoration">✳</div>
                  <small>KEEP THIS TICKET</small>
                </aside>
              </article>
            ))}
          </div>
        )}
      </main>
    )
  }

  // EVENT DETAILS
  if (screen === 'eventDetails' && selectedEvent) {
    const isPast = new Date(selectedEvent.date) <= new Date()
    const soldOut = Number(selectedEvent.available_seats) <= 0

    return (
      <main className="city-screen content-screen event-details-screen">
        <nav className="feature-nav">
          <span className="brand">eventify<span>✳</span></span>
          <button onClick={() => openEvents()}>← Back to events</button>
          <button onClick={loadBookings}>My Bookings</button>
          <button onClick={logout}>Log out</button>
        </nav>

        <div className="details-heading-row">
          <div>
            <span className="eyebrow">THE EXPERIENCE</span>
            <h1>Event details</h1>
          </div>
          <span className="category-pill">{selectedEvent.category}</span>
        </div>

        <section className="event-detail-layout">
          <div className="event-detail-poster">
            {selectedEvent.image_url ? (
              <img
                src={`${API_BASE_URL}${selectedEvent.image_url}`}
                alt={`${selectedEvent.name} poster`}
              />
            ) : (
              <div className="detail-poster-placeholder">{selectedEvent.name}</div>
            )}
          </div>

          <div className="event-detail-info">
            <span className="eyebrow">MAKE IT A MOMENT TO REMEMBER</span>
            <h2>{selectedEvent.name}</h2>
            <div className="detail-info-line"><span>⌖</span><p>{selectedEvent.venue}, {selectedEvent.city}</p></div>
            <div className="detail-info-line"><span>▦</span><p>{formatDate(selectedEvent.date)}</p></div>
            <div className="detail-info-line"><span>₹</span><p>₹{Number(selectedEvent.price).toLocaleString('en-IN')} per ticket</p></div>
            <div className="detail-info-line"><span>◷</span><p>{selectedEvent.available_seats} seats available</p></div>

            <div className="detail-price-row">
              <div>
                <small>TICKET PRICE</small>
                <strong>₹{Number(selectedEvent.price).toLocaleString('en-IN')}</strong>
              </div>
              <button
                className="primary-btn"
                disabled={isPast || soldOut}
                onClick={() => handleBooking(selectedEvent)}
              >
                {isPast ? 'Event ended' : soldOut ? 'Sold out' : 'Book tickets ↗'}
              </button>
            </div>
          </div>
        </section>
 {notice && <p className="notice-message">{notice}</p>}
        {error && <p className="error-message">{error}</p>}
      </main>
    )
  }

  // EVENTS
  return (
    <main className="city-screen content-screen">
      <nav className="feature-nav">
        <span className="brand">eventify<span>✳</span></span>

        <span>Welcome, {user?.name}</span>

        <button onClick={() => setScreen('city')}>
          Change city
        </button>

        <button onClick={loadBookings}>
          My Bookings
        </button>

        <button onClick={logout}>
          Log out
        </button>
      </nav>

      <h1>Discover events in {selectedCity}</h1>
      <p>Your next great experience is waiting.</p>

      {notice && <p className="notice-message">{notice}</p>}
      {error && <p className="error-message">{error}</p>}

      <form
        className="filter-panel"
        onSubmit={(e) => {
          e.preventDefault()
          loadEvents()
        }}
      >
        <input
          name="name"
          placeholder="Search event name"
          value={filters.name}
          onChange={updateFilter}
        />

        <select
          name="category"
          value={filters.category}
          onChange={updateFilter}
        >
          <option value="">All categories</option>
          <option value="Music">Music</option>
          <option value="Comedy">Comedy</option>
          <option value="Art">Art</option>
          <option value="Sports">Sports</option>
          <option value="Technology">Technology</option>
        </select>
        <label>
  From date
  <input
    type="date"
    name="dateFrom"
    value={filters.dateFrom || ''}
    onChange={updateFilter}
  />
</label>

<label>
  To date
  <input
    type="date"
    name="dateTo"
    value={filters.dateTo || ''}
    onChange={updateFilter}
  />
</label>

        <input
          type="number"
          name="minPrice"
          placeholder="Minimum price"
          min="0"
          value={filters.minPrice}
          onChange={updateFilter}
        />

 <input
          type="number"
          name="maxPrice"
          placeholder="Maximum price"
          min="0"
          value={filters.maxPrice}
          onChange={updateFilter}
        />

        <button className="primary-btn" type="submit">
          Apply filters
        </button>

        <button
          className="secondary-btn"
          type="button"
          onClick={() => {
            const cleared = {
              name: '',
              category: '',
              minPrice: '',
              maxPrice: ''
            }

            setFilters(cleared)
            loadEvents(cleared)
          }}
        >
          Clear
        </button>
      </form>

      {isAdmin && (
        <section className="admin-panel">
          <h2>
            {editingId ? 'Edit event' : 'Create a new event'}
          </h2>
         <button
  type="button"
  className="secondary-btn"
  onClick={loadAllBookings}
>
  View All Bookings
</button>
          <form
            className="admin-form"
            onSubmit={handleEventSubmit}
          >
            <input
              name="event_code"
              placeholder="Event code (e.g. EVT001)"
              value={eventForm.event_code}
              onChange={handleEventFormChange}
              required
              disabled={Boolean(editingId)}
            />

            <input
              name="name"
              placeholder="Event name"
              value={eventForm.name}
              onChange={handleEventFormChange}
              required
            />

            <input
              name="venue"
              placeholder="Venue"
              value={eventForm.venue}
              onChange={handleEventFormChange}
              required
            />

            <input
              name="city"
              placeholder="City"
              value={eventForm.city}
              onChange={handleEventFormChange}
              required
            />

            <select
              name="category"
              value={eventForm.category}
              onChange={handleEventFormChange}
              required
            >
              <option value="">Select category</option>
              <option value="Music">Music</option>
              <option value="Comedy">Comedy</option>
              <option value="Art">Art</option>
              <option value="Sports">Sports</option>
              <option value="Technology">Technology</option>
              <option value="Theatre">Theatre</option>
              <option value="Conference">Conference</option>
              <option value="Other">Other</option>
            </select>

            <input
              type="datetime-local"
              name="date"
              value={eventForm.date}
              onChange={handleEventFormChange}
              required
            />

            <input
              type="number"
              name="price"
              placeholder="Ticket price (₹)"
              min="0"
              step="0.01"
              value={eventForm.price}
              onChange={handleEventFormChange}
              required
            />

            <input
              type="number"
              name="available_seats"
              placeholder="Available seats"
              min="1"
              step="1"
              value={eventForm.available_seats}
              onChange={handleEventFormChange}
              required
            />

            <label className="admin-image-field">
              Event poster (JPG, PNG or WEBP; max 5 MB)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
              />
            </label>

            {imagePreview && (
              <div className="admin-image-preview">
                <p>Poster preview</p>
                <img src={imagePreview} alt="Event poster preview" />
              </div>
            )}

            <button className="primary-btn" type="submit">
              {editingId ? 'Save changes' : 'Create event'}
            </button>

            {editingId && (
              <button
                className="secondary-btn"
                type="button"
                onClick={resetEventForm}
              >
                Stop editing
              </button>
            )}
          </form>
        </section>
      )}
      {isAdmin && allBookings.length > 0 && (
  <section className="all-bookings-section">
    <h2>All Bookings</h2>

    <div className="all-bookings">
      {allBookings.map((booking) => (
        <div className="booking-card" key={booking.id}>
          <p><strong>Booking ID:</strong> {booking.id}</p>
          <p><strong>User ID:</strong> {booking.user_id}</p>
          <p><strong>Event:</strong> {booking.event_name}</p>
          <p><strong>Quantity:</strong> {booking.quantity}</p>
          <p><strong>Total Price:</strong> ₹{booking.total_price}</p>
          <p><strong>Status:</strong> {booking.status}</p>
          <p><strong>Booking Date:</strong> {booking.booking_date}</p>
        </div>
      ))}
    </div>
  </section>
)}

      {eventsLoading && <p>Loading events...</p>}

      {!eventsLoading && events.length === 0 && (
        <p>No upcoming events found in {selectedCity}.</p>
      )}

      <div className="events-grid">
        {events.map(event => {
          const isPast = new Date(event.date) <= new Date()
          const soldOut = Number(event.available_seats) <= 0

          return (
            <article className="event-card" key={event.id}>
              {event.image_url && (
                <img
                  className="event-poster"
                  src={`${API_BASE_URL}${event.image_url}`}
                  alt={`${event.name} poster`}
                />
              )}

              <span>{event.category}</span>
              <h2>{event.name}</h2>
              <p>{event.venue}, {event.city}</p>
              <p>{formatDate(event.date)}</p>
              <p>₹{event.price}</p>
              <p>{event.available_seats} seats available</p>

              <button
                className="detail-link-btn"
                type="button"
                onClick={() => openEventDetails(event)}
              >
                View event details ↗
              </button>

              <button
                className="primary-btn"
                disabled={isPast || soldOut}
                onClick={() => handleBooking(event)}
              >
                {isPast
                  ? 'Event ended'
                  : soldOut
                    ? 'Sold out'
                    : 'Book tickets'}
              </button>

              {isAdmin && (
                <div className="admin-actions">
                  <button
                    className="secondary-btn"
                    onClick={() => startEditing(event)}
                  >
                    Edit
                  </button>

                  <button
                    className="secondary-btn"
                    onClick={() => handleAddSeats(event.id)}
                  >
                    Add seats
                  </button>

                  <button
                    className="secondary-btn"
                    onClick={() => handleDelete(event.id)}
                  >
                    Delete
                  </button>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </main>
  )
}


export default App
