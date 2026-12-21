export const HOUR = 3600;

// Calculate the outdoor score for each hour
export function scoreHour(hour) {
  const missing = [];
  const deductions = [];

  for (const name of ['temp', 'rain', 'wind', 'uv', 'aqi']) {
    if (!Number.isFinite(hour[name])) {
      missing.push(name);
    }
  }

  if (missing.length > 0 || hour.aqi > 100) {
    let label = 'Unavailable';

    if (hour.aqi > 100) {
      label = 'Elevated AQI';
    }

    return { score: null, label, missing, deductions };
  }

  let score = 100;

  function subtract(name, points) {
    score -= points;
    deductions.push({ name, points });
  }

  if (hour.temp < 50 || hour.temp > 85) {
    subtract('Temperature', 15);
  }

  if (hour.rain >= 60) {
    subtract('Precipitation', 35);
  } else if (hour.rain >= 30) {
    subtract('Precipitation', 15);
  }

  if (hour.wind > 20) {
    subtract('Wind', 15);
  }

  if (hour.uv >= 6) {
    subtract('UV index', 10);
  }

  if (hour.aqi > 50) {
    subtract('Air quality', 20);
  }

  let label = 'Poor';

  if (score >= 80) {
    label = 'Good';
  } else if (score >= 60) {
    label = 'Fair';
  }

  return { score, label, missing, deductions };
}

// Check if an hour can be recommended
function canUse(hour) {
  if (hour.score == null || hour.aqi == null) {
    return false;
  }

  return hour.aqi <= 100;
}

// Find the best two-hour time periods
export function suggestTimes(hours) {
  const pairs = [];

  for (let i = 0; i < hours.length - 1; i++) {
    const first = hours[i];
    const second = hours[i + 1];

    if (!canUse(first) || !canUse(second)) continue;
    if (second.time !== first.time + HOUR) continue;

    pairs.push({
      start: first.time,
      end: second.time + HOUR,
      score: (first.score + second.score) / 2
    });
  }

  pairs.sort((a, b) => b.score - a.score);

  const best = [];

  for (const pair of pairs) {
    let overlaps = false;

    for (const pick of best) {
      if (pair.start < pick.end && pair.end > pick.start) {
        overlaps = true;
        break;
      }
    }

    if (!overlaps) {
      best.push(pair);
    }

    if (best.length === 3) break;
  }

  return best;
}

// Check for missing data
function read(values, key) {
  if (!values || values[key] == null) {
    return null;
  }

  return values[key];
}

// Combine weather and air quality data
export function combineReadings(weather, air) {
  if (!air) air = {};

  const forecast = weather.hourly || {};
  const airQuality = air.hourly || {};
  const times = forecast.time || [];
  const airTimes = airQuality.time || [];
  const temperatures = forecast.temperature_2m || [];

  if (times.length === 0 || !temperatures.some(Number.isFinite)) {
    throw new Error('Missing weather readings');
  }

  const hours = [];

  for (let i = 0; i < times.length; i++) {
    const time = times[i];
    const airIndex = airTimes.indexOf(time);
    const rainIndex = times.indexOf(time + HOUR);

    hours.push({
      time,
      temp: read(temperatures, i),
      wind: read(forecast.wind_speed_10m, i),
      uv: read(forecast.uv_index, i),
      rain: read(forecast.precipitation_probability, rainIndex),
      aqi: read(airQuality.us_aqi, airIndex),
      pm: read(airQuality.pm2_5, airIndex)
    });
  }

  const current = {
    weatherTime: read(weather.current, 'time'),
    airTime: read(air.current, 'time'),
    temp: read(weather.current, 'temperature_2m'),
    code: read(weather.current, 'weather_code'),
    wind: read(weather.current, 'wind_speed_10m'),
    aqi: read(air.current, 'us_aqi'),
    pm: read(air.current, 'pm2_5')
  };

  const partial = hours.every(hour => hour.aqi === null);

  return { current, hours, partial };
}

// Create the 72 hour forecast
export function buildOutlook(data, now) {
  const start = data.hours[0].time;
  const hoursPassed = Math.floor((now - start) / HOUR);
  const currentHour = start + hoursPassed * HOUR;

  const byTime = {};

  for (const hour of data.hours) {
    byTime[hour.time] = hour;
  }

  const current = {
    ...data.current,
    hour: currentHour,
    rain: read(byTime[currentHour], 'rain'),
    uv: read(byTime[currentHour], 'uv')
  };

  const hourly = [];

  for (let i = 1; i <= 72; i++) {
    const time = currentHour + i * HOUR;
    let hour = byTime[time];

    if (!hour) {
      hour = {
        time,
        temp: null,
        rain: null,
        wind: null,
        uv: null,
        aqi: null,
        pm: null
      };
    }

    hourly.push({ ...hour, ...scoreHour(hour) });
  }

  const windows = suggestTimes(hourly);

  return { current, hourly, windows, partial: data.partial };
}