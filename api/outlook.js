import { database, findPlace, query, send } from '../server/common.js';
import { live } from '../server/provider.js';
import { buildOutlook, HOUR } from '../server/forecast.js';

function canReuse(forecast, now) {
  if (!forecast || !forecast.payload) return false;

  const hours = forecast.payload.hours;
  if (!hours) return false;

  const expires = Date.parse(forecast.expires_at);
  const lastHour = hours[hours.length - 1];
  if (!lastHour) return false;

  const threeDaysFromNow = now / 1000 + 72 * HOUR;

  return expires > now && lastHour.time >= threeDaysFromNow;
}

export default async function getOutlook(req, res) {
  if (req.method !== 'GET') {
    return send(res, 405, { error: 'Use GET.' });
  }

  try {
    const db = database(req);
    const id = query(req, 'locationId');
    const place = await findPlace(db, id, res);

    if (!place) return;

    const provider = req.provider || live;
    const now = provider.at || Date.now();

    let forecast = await db.cache(place.id);
    const cached = canReuse(forecast, now);

    // Get new weather data if needed
    if (!cached) {
      const data = await provider.forecast(place).catch(() => null);

      if (!data) {
        return send(res, 502, { error: 'The weather service is unavailable.' });
      }

      const halfHour = 30 * 60 * 1000;

      forecast = {
        location_id: place.id,
        payload: data,
        fetched_at: new Date(now).toISOString(),
        expires_at: new Date(now + halfHour).toISOString()
      };

      if (!data.partial) {
        await db.saveCache(forecast);
      }
    }

    // Send the forecast to the website
    const result = buildOutlook(forecast.payload, now / 1000);

    result.location = place;
    result.fetchedAt = forecast.fetched_at;
    result.cached = cached;
    result.sample = Boolean(provider.at);

    send(res, 200, result);

  } catch {
    send(res, 503, { error: 'Could not load the saved forecast.' });
  }
}