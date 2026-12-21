import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreHour, suggestTimes } from '../server/forecast.js';
import { memoryStore } from '../server/memory.js';
import { dateTools } from '../src/format.js';

// Base weather conditions for scoring tests
const sunny = {
  temp: 70,
  wind: 8,
  uv: 2,
  rain: 10,
  aqi: 40
};

// Weather scoring
test('Mild weather scores 100', () => {
  assert.equal(scoreHour(sunny).score, 100);
});

test('Cold weather and higher AQI lower the score', () => {
  const hour = scoreHour({ ...sunny, temp: 45, aqi: 65 });

  assert.equal(hour.score, 65);
  assert.equal(hour.label, 'Fair');
});

test('Rain deductions', () => {
  assert.equal(scoreHour({ ...sunny, rain: 30 }).score, 85);
  assert.equal(scoreHour({ ...sunny, rain: 60 }).score, 65);
});

test('Wind and UV limits', () => {
  assert.equal(scoreHour({ ...sunny, wind: 20, uv: 5 }).score, 100);
  assert.equal(scoreHour({ ...sunny, wind: 21, uv: 6 }).score, 75);
});

test('Elevated AQI and missing readings', () => {
  assert.equal(scoreHour({ ...sunny, aqi: 101 }).label, 'Elevated AQI');
  assert.equal(scoreHour({ ...sunny, wind: null }).score, null);
  assert.equal(scoreHour({ ...sunny, wind: 0 }).score, 100);
});

// Suggested time windows
test('Nonconsecutive hours are not recommended', () => {
  const hours = [
    { time: 0, score: 90, aqi: 40 },
    { time: 7200, score: 95, aqi: 42 }
  ];

  assert.deepEqual(suggestTimes(hours), []);
});

// Location storage
const locations = [
  {
    provider_location_id: 1,
    name: 'College Park',
    region: 'Maryland'
  },
  {
    provider_location_id: 2,
    name: 'College Park',
    region: 'Georgia'
  }
];

test('Locations with the same name have different IDs', () => {
  const db = memoryStore();
  const places = db.savePlaces(locations);

  assert.equal(places.length, 2);
  assert.notEqual(places[0].id, places[1].id);
});

test('Popular locations are ordered by selections', () => {
  const db = memoryStore();
  const [md, ga] = db.savePlaces(locations);

  db.record(ga.id);
  db.record(md.id);
  db.record(md.id);

  const popular = db.popular();

  assert.equal(popular[0].region, 'Maryland');
  assert.equal(popular[0].selections, 2);
});

// Temperature and wind conversions
test('Metric unit conversion', () => {
  const format = dateTools('America/New_York', true);

  assert.equal(format.temp(32), '0°C');
  assert.equal(format.wind(10), '16.1 km/h');
});