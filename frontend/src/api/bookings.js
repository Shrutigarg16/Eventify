
const API_URL = 'http://localhost:5000/api/bookings';

function getAuthHeaders() {
  const token = localStorage.getItem('eventifyToken');

  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

async function handleResponse(response) {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}

// Get bookings belonging to the logged-in user.
export async function getMyBookings() {
  return handleResponse(
    await fetch(`${API_URL}/me`, {
      headers: getAuthHeaders()
    })
  );
}
// Get all bookings (admin only).
export async function getAllBookings() {
  return handleResponse(
    await fetch(`${API_URL}/all`, {
      headers: getAuthHeaders()
    })
  );
}

// Cancel a booking.
export async function cancelBooking(bookingId) {
  return handleResponse(
    await fetch(`${API_URL}/${bookingId}/cancel`, {
      method: 'POST',
      headers: getAuthHeaders()
    })
  );
}
