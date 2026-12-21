// Get data from the server
async function request(url, options) {
  const response = await fetch(url, options);
  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error('Unable to read the server response.');
  }

  if (!response.ok) {
    const message = data.error || 'Unable to load this request.';
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

// Search for a city
export function searchPlaces(city) {
  const query = encodeURIComponent(city);
  return request('/api/search?q=' + query);
}

// Get popular searches
export function popularPlaces() {
  return request('/api/popular');
}

// Save a selected city
export function recordSelection(locationId) {
  const options = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ locationId })
  };

  return request('/api/popular', options);
}

// Use College Park as the default location
async function getCampusId() {
  const places = await searchPlaces('20742');

  for (const place of places) {
    if (place.region === 'Maryland') {
      return place.id;
    }
  }

  throw new Error('Choose a city to see its forecast.');
}

// Get the weather forecast
export async function loadForecast(id) {
  if (!id) {
    id = await getCampusId();
  }

  return request('/api/outlook?locationId=' + encodeURIComponent(id));
}