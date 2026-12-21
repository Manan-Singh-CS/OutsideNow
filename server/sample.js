import { readFile } from 'node:fs/promises';

// Sample locations for testing
const campus = {
  name: 'College Park',
  country: 'United States',
  timezone: 'America/New_York'
};

const maryland = {
  ...campus,
  provider_location_id: 4351977,
  region: 'Maryland',
  county: "Prince George's County"
};

const georgia = {
  ...campus,
  provider_location_id: 4188815,
  region: 'Georgia',
  county: 'Fulton County'
};

function search(query) {
  const text = query.trim().toLowerCase();

  if (['20740', '20741', '20742', 'md'].includes(text)) {
    return [maryland];
  }

  if (text === 'ga') {
    return [georgia];
  }

  const matches = [];

  for (const place of [maryland, georgia]) {
    const name = place.name + ', ' + place.region;

    if (name.toLowerCase().includes(text)) {
      matches.push(place);
    }
  }

  return matches;
}

const samples = {
  Maryland: {
    file: 'college-park-md.csv',
    temp: 43.6,
    wind: 5.6
  },
  Georgia: {
    file: 'college-park-ga.csv',
    temp: 51,
    wind: 2.7
  }
};

// Read weather data from the CSV files
async function forecast(place) {
  const data = samples[place.region];
  const path = new URL('../docs/data/' + data.file, import.meta.url);
  const csv = await readFile(path, 'utf8');
  const rows = csv.trim().split('\n').map(line => line.split(','));
  const hours = [];

  // Skip the column names
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const next = rows[i + 1];

    let rain = null;

    if (next) {
      rain = Number(next[3]);
    }

    hours.push({
      time: Date.parse(row[1]) / 1000,
      temp: Number(row[2]),
      rain,
      wind: Number(row[4]),
      uv: Number(row[5]),
      aqi: Number(row[6]),
      pm: Number(row[7])
    });
  }

  const first = hours[0];

  const current = {
    weatherTime: first.time + 1800,
    airTime: first.time,
    temp: data.temp,
    wind: data.wind,
    aqi: first.aqi,
    pm: first.pm,
    code: 0
  };

  return { current, hours, partial: false };
}

export const sample = {
  at: Date.parse('2026-12-20T12:30-05:00'),
  search,
  forecast
};