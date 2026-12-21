import { supabaseStore } from './supabase.js';

export function database(req) {
  if (req.db) {
    return req.db;
  }

  return supabaseStore();
}

export function send(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

export function query(req, key) {
  const url = new URL(req.url, 'http://localhost');
  return url.searchParams.get(key);
}

// Find a city using its ID
export async function findPlace(db, value, res) {
  let id = value;

  if (typeof value === 'string') {
    id = Number(value);
  }

  const validId = Number.isInteger(id) && id > 0 && id <= 2147483647;

  if (!validId || String(id) !== String(value)) {
    send(res, 400, { error: 'Invalid location.' });
    return;
  }

  const place = await db.place(id);

  if (!place) {
    send(res, 404, { error: 'Location not found.' });
    return;
  }

  return place;
}