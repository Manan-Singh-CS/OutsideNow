import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { Thermometer, Wind, CloudRain, Leaf, Sun } from 'lucide-react';
import { placeName, dateTools, sky } from './format';

// Score colors
const colors = {
  Good: '#358064',
  Fair: '#dc9d37',
  Poor: '#c86352',
  'Elevated AQI': '#9363a4',
  Unavailable: '#93a29e'
};

// Display a dash for missing information
function display(value) {
  if (value == null) return '—';
  return value;
}

// Weather cards
function WeatherCard({ icon, title, value, note }) {
  return (
    <section>
      {icon}
      {title}
      <strong>{display(value)}</strong>
      <small>{note}</small>
    </section>
  );
}

function Conditions({ current, format }) {
  return (
    <div className="cards">

      <WeatherCard
        icon={<Thermometer size={22} />}
        title="Temperature"
        value={format.temp(current.temp)}
        note={sky(current.code)}
      />

      <WeatherCard
        icon={<Leaf size={22} />}
        title="Air quality"
        value={current.aqi}
        note={'U.S. AQI at ' + format.time(current.airTime)}
      />

      <WeatherCard
        icon={<CloudRain size={22} />}
        title="Precipitation"
        value={format.number(current.rain, '%')}
        note="Chance this hour"
      />

      <WeatherCard
        icon={<Wind size={22} />}
        title="Wind speed"
        value={format.wind(current.wind)}
        note="At 10 meters"
      />

    </div>
  );
}

// Explain the score
function explainScore(hour) {
  if (hour.aqi > 100) {
    return 'AQI is above 100.';
  }

  if (hour.missing.length > 0) {
    return 'Missing readings for ' + hour.missing.join(', ');
  }

  if (hour.deductions.length === 0) {
    return 'All five readings are in range.';
  }

  const reasons = [];

  for (const item of hour.deductions) {
    reasons.push(item.name + ' −' + item.points);
  }

  return reasons.join(' · ');
}

// Hourly weather information
function readings(hour, format) {
  return [
    format.temp(hour.temp),
    format.number(hour.rain, '%') + ' rain',
    format.wind(hour.wind),
    'UV ' + display(hour.uv),
    'AQI ' + display(hour.aqi)
  ].join(' · ');
}

// Hourly forecast table
function HourlyTable({ hours, format, open }) {
  return (
    <details open={open}>
      <summary>Hourly table</summary>

      <div className="scroll" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Start</th>
              <th>Temp</th>
              <th>Rain</th>
              <th>Wind</th>
              <th>UV</th>
              <th>AQI</th>
              <th>PM2.5 (µg/m³)</th>
              <th>Score</th>
            </tr>
          </thead>

          <tbody>
            {hours.map(hour => (
              <tr key={hour.time}>
                <th>
                  {format.hour(hour.time)} {format.zone(hour.time)}
                </th>
                <td>{format.temp(hour.temp)}</td>
                <td>{format.number(hour.rain, '%')}</td>
                <td>{format.wind(hour.wind)}</td>
                <td>{display(hour.uv)}</td>
                <td>{display(hour.aqi)}</td>
                <td>{display(hour.pm)}</td>
                <td>{display(hour.score)} {hour.label}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

// Display 24 hours at a time
function Hourly({ hours, format, home }) {
  const [dayStart, setDayStart] = useState(0);
  const [hourIndex, setHourIndex] = useState(0);

  const day = hours.slice(dayStart, dayStart + 24);
  const active = day[hourIndex];

  function changeDay(start) {
    setDayStart(start);
    setHourIndex(0);
  }

  function changeHour(event) {
    setHourIndex(Number(event.target.value));
  }

  const labels = [];
  const bars = [];

  for (const hour of day) {
    if (!labels.includes(hour.label)) {
      labels.push(hour.label);
    }

    bars.push({
      time: hour.time,
      score: hour.score ?? 0,
      fill: colors[hour.label],
      stroke: hour === active ? '#123e32' : 'none'
    });
  }

  return (
    <section className="panel">
      <h2>Hourly outlook</h2>

      <div className="tabs">
        <button aria-pressed={dayStart === 0} onClick={() => changeDay(0)}>
          Next 24h
        </button>

        <button aria-pressed={dayStart === 24} onClick={() => changeDay(24)}>
          24–48h
        </button>

        <button aria-pressed={dayStart === 48} onClick={() => changeDay(48)}>
          48–72h
        </button>
      </div>

      <small>
        {format.day(day[0].time)} – {format.day(day[23].time)} · Local time
      </small>

      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={bars} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
          <XAxis dataKey="time" tickFormatter={format.hour} minTickGap={20} />
          <YAxis domain={[0, 100]} width={34} />

          <Bar
            dataKey="score"
            minPointSize={4}
            radius={[4, 4, 0, 0]}
            strokeWidth={2}
            isAnimationActive={false}
            onClick={(bar, index) => setHourIndex(index)}
          />
        </BarChart>
      </ResponsiveContainer>

      <div className="legend">
        {labels.map(label => (
          <span key={label}>
            <i style={{ background: colors[label] }} />
            {label}
          </span>
        ))}
      </div>

      <div className="readings">
        <label>
          Hour
          <select value={hourIndex} onChange={changeHour}>
            {day.map((hour, i) => (
              <option key={hour.time} value={i}>
                {format.day(hour.time)} · {format.hour(hour.time)} {format.zone(hour.time)}
              </option>
            ))}
          </select>
        </label>

        <div aria-live="polite">
          <b>{display(active.score)} · {active.label}</b>
          <p>{readings(active, format)}</p>
          <small>{explainScore(active)}</small>
        </div>
      </div>

      <HourlyTable hours={day} format={format} open={!home} />
    </section>
  );
}

// Recommend the best times to go outside
function Suggestions({ data, format }) {
  const [choice, setChoice] = useState(0);
  const pick = data.windows[choice];
  const pair = [];

  if (pick) {
    for (const hour of data.hourly) {
      if (hour.time >= pick.start && hour.time < pick.end) {
        pair.push(hour);
      }
    }
  }

  if (pair.length !== 2) {
    return (
      <aside className="panel">
        <h2>Suggested time</h2>
        <p>No two hours in a row have complete readings and an AQI of 100 or lower.</p>
      </aside>
    );
  }

  const maxRain = Math.max(pair[0].rain, pair[1].rain);
  const maxAQI = Math.max(pair[0].aqi, pair[1].aqi);
  const names = ['Top pick', 'Option 2', 'Option 3'];

  return (
    <aside className="panel">
      <h2><Sun size={21} /> Suggested time</h2>

      <section>
        <small>
          {format.day(pick.start)} · {format.zone(pick.start)}
        </small>

        <strong>{format.span(pick.start, pick.end)}</strong>

        <b>{pick.score} / 100</b> · two-hour average

        <p>Rain chance up to {maxRain}%. AQI up to {maxAQI}.</p>

        <details>
          <summary>Why this window?</summary>

          {pair.map(hour => (
            <p key={hour.time}>
              <b>{format.hour(hour.time)} · {hour.score} points</b>
              <br />
              {readings(hour, format)}
              <br />
              {explainScore(hour)}
            </p>
          ))}
        </details>

        <div className="tabs">
          {data.windows.map((option, i) => (
            <button
              key={option.start}
              aria-pressed={choice === i}
              onClick={() => setChoice(i)}
            >
              {names[i]}
            </button>
          ))}
        </div>
      </section>
    </aside>
  );
}

// Main forecast page
export default function Outlook({ data, home }) {
  const [metric, setMetric] = useState(false);

  const place = data.location;
  const current = data.current;
  const format = dateTools(place.timezone, metric);
  const updated = Date.parse(data.fetchedAt) / 1000;
  const Heading = home ? 'h2' : 'h1';

  return (
    <>
      <div className="row">
        <div>
          <Heading>{placeName(place)}</Heading>

          <small>
            {place.county && place.county + ' · '}
            {place.country}
          </small>
        </div>

        <div>
          <button onClick={() => setMetric(!metric)}>
            {metric ? 'Use °F' : 'Use °C'}
          </button>

          {home && (
            <a href={'/outlook?locationId=' + place.id}>
              72-hour outlook
            </a>
          )}

          {!home && <a href="/">Change place</a>}
        </div>
      </div>

      {data.partial && (
        <p className="notice">
          Air quality is unavailable. Scores are paused.
        </p>
      )}

      {current.aqi > 100 && (
        <p className="notice">
          Elevated AQI. Check local air quality guidance.
        </p>
      )}

      <Conditions current={current} format={format} />

      <small>
        Weather at {format.time(current.weatherTime)} · Updated
        {' '}{format.day(updated)} at {format.time(updated)}
        {' '}{format.zone(updated)}
        {data.cached && ' · Cached'}
      </small>

      <div className="forecast">
        <Hourly hours={data.hourly} format={format} home={home} />
        <Suggestions data={data} format={format} />
      </div>

      <small>
        Forecasts can change. Check local alerts and daylight before you leave.
      </small>
    </>
  );
}