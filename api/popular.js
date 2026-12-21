import { database, findPlace, send } from '../server/common.js';

async function readBody(req) {
  const limit = 2048;

  if (Number(req.headers['content-length']) > limit) {
    return null;
  }

  let body = req.body;

  // Read the request when running locally
  if (body === undefined) {
    body = '';
    req.setEncoding('utf8');

    for await (const part of req) {
      body += part;

      if (Buffer.byteLength(body) > limit) {
        return null;
      }
    }
  }

  if (typeof body === 'string') {
    return JSON.parse(body);
  }

  return body;
}

export default async function popular(req, res) {
  try {
    const db = database(req);

    // Get the most popular cities
    if (req.method === 'GET') {
      const cities = await db.popular();
      return send(res, 200, cities);
    }

    if (req.method !== 'POST') {
      return send(res, 405, { error: 'Use GET or POST.' });
    }

    const type = req.headers['content-type'] || '';

    if (!type.startsWith('application/json')) {
      return send(res, 415, { error: 'Send JSON.' });
    }

    const body = await readBody(req).catch(() => null);

    if (!body) {
      return send(res, 400, { error: 'Invalid JSON.' });
    }

    // Save the selected city
    const place = await findPlace(db, body.locationId, res);

    if (!place) return;

    await db.record(place.id);

    send(res, 201, { recorded: true });

  } catch {
    send(res, 503, { error: 'Popular searches are unavailable.' });
  }
}