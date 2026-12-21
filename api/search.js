import { database, query, send } from '../server/common.js';
import { live } from '../server/provider.js';

export default async function search(req, res) {
  if (req.method !== 'GET') {
    return send(res, 405, { error: 'Use GET.' });
  }

  const city = (query(req, 'q') || '').trim();

  if (city.length < 2 || city.length > 80) {
    return send(res, 400, { error: 'Enter a valid city or ZIP code.' });
  }

  // Search for the city
  const provider = req.provider || live;
  let places;

  try {
    places = await provider.search(city);
  } catch {
    return send(res, 502, { error: 'Unable to search for locations.' });
  }

  if (places.length === 0) {
    return send(res, 200, []);
  }

  try {
    const db = database(req);
    const saved = await db.savePlaces(places);
    const results = [];

    // Keep the cities in the original search order
    for (const place of places) {
      for (const row of saved) {
        if (Number(row.provider_location_id) === place.provider_location_id) {
          results.push(row);
          break;
        }
      }
    }

    send(res, 200, results);

  } catch {
    send(res, 503, { error: 'Could not save locations.' });
  }
}