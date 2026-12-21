import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MapPin, Search } from 'lucide-react';
import { About, Help } from './Pages';
import Outlook from './Outlook';
import { searchPlaces, loadForecast, popularPlaces, recordSelection } from './api';
import { placeName } from './format';
import './style.css';

const page = window.location.pathname;
const home = page === '/';
const showForecast = home || page === '/outlook';

const pages = {
  '/': 'Home',
  '/outlook': 'Outlook',
  '/about': 'About',
  '/help': 'Help'
};

document.title = (pages[page] || 'Page unavailable') + ' | OutsideNow';

function activePage(path) {
  if (page === path) return 'page';
}

// Search for a city or ZIP code
function CitySearch({ chooseCity, loading }) {
  const [matches, setMatches] = useState([]);
  const [message, setMessage] = useState('');
  const [searching, setSearching] = useState(false);

  function clearResults() {
    setMatches([]);
    setMessage('');
  }

  function pickMatch(id) {
    clearResults();
    chooseCity(id);
  }

  async function search(event) {
    event.preventDefault();

    const city = event.currentTarget.elements.city.value.trim();

    clearResults();
    setSearching(true);

    try {
      const places = await searchPlaces(city);
      setMatches(places);

      if (places.length === 0) {
        setMessage('No matches. Try a city or ZIP code.');
      }
    } catch (error) {
      setMessage(error.message);
    }

    setSearching(false);
  }

  return (
    <section className="hero">
      <div className="wrap">
        <h1>Find the best time<br />to get <em>outside.</em></h1>

        <p>Compare weather and air quality over the next 72 hours.</p>

        <form role="search" onSubmit={search}>
          <MapPin size={20} />

          <input
            name="city"
            type="search"
            placeholder="Enter a city or ZIP code"
            aria-label="City or ZIP code"
            minLength={2}
            maxLength={80}
            required
            readOnly={searching}
            onChange={clearResults}
          />

          <button disabled={searching}>
            <Search size={18} />
            {searching ? ' Searching…' : ' Search'}
          </button>
        </form>

        <div className="matches" aria-live="polite">
          {message}

          {matches.length > 0 && 'Choose a location'}

          {matches.map(place => (
            <button
              key={place.id}
              disabled={loading}
              onClick={() => pickMatch(place.id)}
            >
              {placeName(place)}
              {place.county && ' · ' + place.county}
              {place.region && place.region !== place.name && ' · ' + place.country}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function App() {
  const [forecast, setForecast] = useState(null);
  const [popular, setPopular] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [popularMessage, setPopularMessage] = useState('');

  let outlookLink = '/outlook';

  if (forecast) {
    outlookLink += '?locationId=' + forecast.location.id;
  }

  // Update the popular searches
  async function updatePopular(id) {
    try {
      if (id) {
        await recordSelection(id);
      }

      const cities = await popularPlaces();
      setPopular(cities);

      if (cities.length === 0) {
        setPopularMessage('Pick a city to add it here.');
      } else {
        setPopularMessage('');
      }
    } catch {
      setPopular([]);
      setPopularMessage('Popular searches are unavailable.');
    }
  }

  // Load the city's forecast
  async function showCity(id, countSearch = false) {
    setLoading(true);
    setForecast(null);
    setError('');

    let selectedId = null;

    try {
      const data = await loadForecast(id);
      setForecast(data);

      // Only count a search when someone selects a city
      if (countSearch) {
        selectedId = data.location.id;

        window.history.replaceState(
          null,
          '',
          '/?locationId=' + selectedId
        );
      }
    } catch (error) {
      setError(error.message);
    }

    if (home) {
      await updatePopular(selectedId);
    }

    setLoading(false);
  }

  useEffect(() => {
    if (!showForecast) return;

    const params = new URLSearchParams(window.location.search);
    showCity(params.get('locationId'));
  }, []);

  function chooseCity(id) {
    showCity(id, true);
    window.scrollTo(0, 0);
  }

  return (
    <>
      <header className="wrap">
        <a className="brand" href="/">
          <img src="/mark.png" alt="" />
          OutsideNow
        </a>

        <nav>
          <a href="/" aria-current={activePage('/')}>Home</a>
          <a href={outlookLink} aria-current={activePage('/outlook')}>Outlook</a>
          <a href="/about" aria-current={activePage('/about')}>About</a>
          <a href="/help" aria-current={activePage('/help')}>Help</a>
        </nav>
      </header>

      <main>
        {home && (
          <CitySearch chooseCity={chooseCity} loading={loading} />
        )}

        {page === '/about' && <About />}
        {page === '/help' && <Help />}

        {!pages[page] && (
          <p className="wrap">
            Page unavailable. <a href="/">Return home</a>
          </p>
        )}

        {showForecast && (
          <div className="wrap content">

            {loading && !forecast && (
              <p role="status">Getting the forecast…</p>
            )}

            {error && (
              <p role="alert">
                {error} <a href="/">Try again</a>
              </p>
            )}

            {forecast && <Outlook data={forecast} home={home} />}

            {home && (
              <section className="popular">
                <h2>Popular searches</h2>

                {popularMessage && (
                  <p role="status">{popularMessage}</p>
                )}

                {popular.map(place => (
                  <button
                    key={place.id}
                    disabled={loading}
                    onClick={() => chooseCity(place.id)}
                  >
                    {placeName(place)}
                    {place.county && ' · ' + place.county}
                    <b>{place.selections}</b>
                  </button>
                ))}
              </section>
            )}
          </div>
        )}
      </main>

      <footer>
        <div className="wrap">
          <b>OutsideNow · GreenSteps Community Recreation</b>

          <div>
            <a href="https://open-meteo.com/">Open-Meteo</a> ·{' '}
            <a href="https://geonames.org/">GeoNames</a> ·{' '}
            <a href="https://open-meteo.com/en/docs/air-quality-api#attribution">
              CAMS &amp; CAMS ENSEMBLE
            </a> ·{' '}
            <a href="https://creativecommons.org/licenses/by/4.0/">
              CC BY 4.0
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);