// Display the city and state
export function placeName(place) {
  if (place.region && place.region !== place.name) {
    return place.name + ', ' + place.region;
  }

  if (place.country) {
    return place.name + ', ' + place.country;
  }

  return place.name;
}

export function dateTools(timeZone, metric) {

  // Format the local time
  const clock = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit'
  });

  // Format the date
  const calendar = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  const zoneName = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'short'
  });

  function time(seconds) {
    if (seconds == null) return '—';

    return clock.format(seconds * 1000);
  }

  function hour(seconds) {
    return time(seconds).replace(':00', '');
  }

  function day(seconds) {
    return calendar.format(seconds * 1000);
  }

  function zone(seconds) {
    const parts = zoneName.formatToParts(seconds * 1000);

    for (const part of parts) {
      if (part.type === 'timeZoneName') {
        return part.value;
      }
    }

    return timeZone;
  }

  // Display the suggested time period
  function span(start, end) {
    const first = hour(start);
    const last = hour(end);

    if (day(start) !== day(end)) {
      return first + ' – ' + day(end) + ' ' + last;
    }

    const startZone = zone(start);
    const endZone = zone(end);

    if (startZone !== endZone) {
      return first + ' ' + startZone + ' – ' + last + ' ' + endZone;
    }

    return first + ' – ' + last;
  }

  // Round numbers to one decimal place
  function number(value, unit = '') {
    if (!Number.isFinite(value)) return '—';

    const rounded = Number(value.toFixed(1));

    return rounded + unit;
  }

  // Convert temperature
  function temp(fahrenheit) {
    if (!Number.isFinite(fahrenheit)) return '—';

    if (metric) {
      const celsius = (fahrenheit - 32) * 5 / 9;
      return number(celsius, '°C');
    }

    return number(fahrenheit, '°F');
  }

  // Convert wind speed
  function wind(mph) {
    if (!Number.isFinite(mph)) return '—';

    if (metric) {
      const kmh = mph * 1.609344;
      return number(kmh, ' km/h');
    }

    return number(mph, ' mph');
  }

  return { time, day, hour, span, zone, temp, wind, number };
}

// Convert weather codes into descriptions
export function sky(code) {
  if (code == null) return 'Unavailable';
  if (code === 0) return 'Clear sky';
  if (code < 3) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if (code < 50) return 'Fog';
  if (code < 60) return 'Drizzle';
  if (code < 70) return 'Rain';
  if (code < 80 || code === 85 || code === 86) return 'Snow';
  if (code < 90) return 'Showers';

  return 'Thunderstorms';
}