import { combineReadings } from './forecast.js';

// Get data from the API
async function getData(url, params) {
  const query = new URLSearchParams(params);

  const response = await fetch(url + '?' + query, {
    signal: AbortSignal.timeout(11000)
  });

  if (!response.ok) {
    throw new Error('Open-Meteo request failed');
  }

  const data = await response.json();

  if (!data || data.error) {
    throw new Error('Missing provider data');
  }

  return data;
}

// Search by city or ZIP code
async function search(city) {
  const url = 'https://geocoding-api.open-meteo.com/v1/search';

  const data = await getData(url, {
    name: city,
    count: 5,
    language: 'en',
    format: 'json'
  });

  const places = [];
  const results = data.results || [];

  for (const item of results) {
    if (!item.id || !item.name || !item.country || !item.timezone) continue;
    if (!Number.isFinite(item.latitude)) continue;
    if (!Number.isFinite(item.longitude)) continue;

    places.push({
      provider_location_id: item.id,
      name: item.name,
      region: item.admin1 || null,
      county: item.admin2 || null,
      country: item.country,
      timezone: item.timezone,
      latitude: item.latitude,
      longitude: item.longitude
    });
  }

  return places;
}

// Get weather and air quality information
async function forecast(place) {
  const weatherURL = 'https://api.open-meteo.com/v1/forecast';
  const airURL = 'https://air-quality-api.open-meteo.com/v1/air-quality';

  const location = {
    latitude: place.latitude,
    longitude: place.longitude,
    timezone: 'auto',
    timeformat: 'unixtime',
    forecast_days: 5
  };

  // Get air quality
  const airRequest = getData(airURL, {
    ...location,
    current: 'us_aqi,pm2_5',
    hourly: 'us_aqi,pm2_5'
  }).catch(() => null);

  // Get weather
  const weather = await getData(weatherURL, {
    ...location,
    temperature_unit: 'fahrenheit',
    wind_speed_unit: 'mph',
    current: 'temperature_2m,weather_code,wind_speed_10m',
    hourly: 'temperature_2m,precipitation_probability,wind_speed_10m,uv_index'
  });

  const air = await airRequest;

  return combineReadings(weather, air);
}

export const live = { search, forecast };