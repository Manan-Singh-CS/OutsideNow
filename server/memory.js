// Temporary storage when Supabase isn't set up
export function memoryStore() {
  const places = new Map();
  const forecasts = new Map();
  const counts = new Map();

  function savePlaces(cities) {
    const saved = [];

    for (const city of cities) {
      const id = city.provider_location_id;
      const entry = { ...city, id };

      places.set(id, entry);
      saved.push(entry);
    }

    return saved;
  }

  function place(id) {
    return places.get(id);
  }

  function cache(id) {
    return forecasts.get(id) || null;
  }

  function saveCache(forecast) {
    forecasts.set(forecast.location_id, forecast);
  }

  function record(id) {
    const count = counts.get(id) || 0;
    counts.set(id, count + 1);
  }

  // Get the five most searched cities
  function popular() {
    const cities = [];

    for (const id of counts.keys()) {
      const city = places.get(id);
      cities.push({ ...city, selections: counts.get(id) });
    }

    cities.sort(function (a, b) {
      if (a.selections === b.selections) {
        return a.name.localeCompare(b.name);
      }

      return b.selections - a.selections;
    });

    return cities.slice(0, 5);
  }

  return { savePlaces, place, cache, saveCache, record, popular };
}