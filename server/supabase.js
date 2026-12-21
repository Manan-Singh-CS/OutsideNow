import { createClient } from '@supabase/supabase-js';

// Get database credentials
export function credentials() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url && !key) return null;

  if (!url || !key) {
    throw new Error('Set both the Supabase URL and key.');
  }

  return { url, key };
}

// Check for database errors
async function run(query) {
  const result = await query;

  if (result.error) {
    throw new Error('Database request failed (' + result.error.code + ')');
  }

  return result.data;
}

// Connect to Supabase
export function supabaseStore(config = credentials()) {
  if (!config) {
    throw new Error('Supabase credentials are required.');
  }

  const db = createClient(config.url, config.key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    }
  });

  // Save cities without creating duplicates
  function savePlaces(cities) {
    const query = db.from('locations')
      .upsert(cities, { onConflict: 'provider_location_id' })
      .select();

    return run(query);
  }

  // Find a city by ID
  function place(id) {
    const query = db.from('locations')
      .select()
      .eq('id', id)
      .maybeSingle();

    return run(query);
  }

  // Get a saved forecast
  function cache(id) {
    const query = db.from('forecast_cache')
      .select()
      .eq('location_id', id)
      .maybeSingle();

    return run(query);
  }

  // Save weather information
  function saveCache(forecast) {
    const query = db.from('forecast_cache')
      .upsert(forecast, { onConflict: 'location_id' });

    return run(query);
  }

  // Record a search
  function record(id) {
    const query = db.from('search_events')
      .insert({ location_id: id });

    return run(query);
  }

  // Get the five most popular cities
  function popular() {
    const query = db.from('popular_locations')
      .select()
      .order('selections', { ascending: false })
      .order('name')
      .order('region')
      .order('id')
      .limit(5);

    return run(query);
  }

  return { savePlaces, place, cache, saveCache, record, popular };
}