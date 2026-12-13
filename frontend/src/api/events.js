
const API_URL = 'https://eventify-q36b.onrender.com/api/events';

function getAuthHeaders() {
  const token = localStorage.getItem('eventifyToken');

  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handleResponse(response) {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}

export async function getEvents(city, filters = {}) {
  const params = new URLSearchParams();

  if (city) params.set('city', city);

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value != null) {
      params.set(key, value);
    }
  });

  return handleResponse(
    await fetch(`${API_URL}/search?${params.toString()}`)
  );
}

export async function bookEvent(eventId, quantity) {
  return handleResponse(await fetch(`${API_URL}/${eventId}/book`, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ quantity: Number(quantity) })
  }));
}

export async function createEvent(event) {
  const formData = new FormData();

  Object.entries(event).forEach(([key, value]) => {
    if (value !== null && value !== undefined) {
      formData.append(key, value);
    }
  });

  return handleResponse(await fetch(API_URL, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: formData
  }));
}

export async function updateEvent(eventId, event) {
  const formData = new FormData();

  Object.entries(event).forEach(([key, value]) => {
    if (value !== null && value !== undefined) {
      formData.append(key, value);
    }
  });

  return handleResponse(await fetch(`${API_URL}/${eventId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: formData
  }));
}

export async function deleteEvent(eventId) {
  return handleResponse(await fetch(`${API_URL}/${eventId}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  }));
}

export async function addSeats(eventId, quantity) {
  return handleResponse(await fetch(`${API_URL}/${eventId}/add-seats`, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ quantity: Number(quantity) })
  }));
}

