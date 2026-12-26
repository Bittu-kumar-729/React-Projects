import React, { useEffect, useRef, useState } from 'react'
import { getForecast, searchCities } from './api.js'
import { cityLabel, condition, currentTime, localDay, temperature } from './weather.js'

// A default city for the first visit, not the user's detected location.
const initialPlace = {
  id: 'kolkata',
  name: 'Kolkata',
  admin1: 'West Bengal',
  country: 'India',
  latitude: 22.57,
  longitude: 88.36,
}

function CurrentWeather({ place, data, unit }) {
  const current = data.current
  const weather = condition(current.weather_code, current.is_day === 1)
  const metrics = [
    ['Feels like', temperature(current.apparent_temperature, unit)],
    [
      'Humidity',
      Number.isFinite(current.relative_humidity_2m)
        ? current.relative_humidity_2m + '%'
        : '—',
    ],
    [
      'Wind',
      Number.isFinite(current.wind_speed_10m)
        ? Math.round(current.wind_speed_10m) + ' km/h'
        : '—',
    ],
    [
      'Rain chance',
      Number.isFinite(data.daily.precipitation_probability_max?.[0])
        ? data.daily.precipitation_probability_max[0] + '% today'
        : '—',
    ],
  ]
  return (
    <section className="current panel" aria-label="Current weather">
      <div className="current-top">
        <div>
          <p className="overline">Current conditions</p>
          <h1>{place.name}</h1>
          <p className="location">{cityLabel(place)}</p>
        </div>
        <div className="current-icon" aria-hidden="true">{weather.icon}</div>
      </div>
      <div className="current-reading">
        <strong>{temperature(current.temperature_2m, unit)}</strong>
        <div>
          <p>{weather.text}</p>
          <span>Local time: {currentTime(current.time)}</span>
        </div>
      </div>
      <div className="metrics">
        {metrics.map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </section>
  )
}

function Forecast({ data, unit }) {
  const days = data.daily
  return (
    <section className="forecast panel">
      <h2>5-day forecast</h2>
      <div className="forecast-grid">
        {days.time.map((date, index) => {
          const weather = condition(days.weather_code?.[index])
          const rain = days.precipitation_probability_max?.[index]
          return (
            <article className="day" key={date}>
              <span className="day-name">
                {index === 0 ? 'Today' : localDay(date)}
              </span>
              <span className="day-icon" aria-hidden="true">{weather.icon}</span>
              <span className="day-condition">{weather.text}</span>
              <div className="temps">
                <strong>{temperature(days.temperature_2m_max?.[index], unit)}</strong>
                <span>{temperature(days.temperature_2m_min?.[index], unit)}</span>
              </div>
              <span className="rain">
                {Number.isFinite(rain) ? 'Rain ' + rain + '%' : 'Rain —'}
              </span>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default function App() {
  const [query, setQuery] = useState('')
  const [places, setPlaces] = useState([])
  const [searching, setSearching] = useState(false)
  const [searchMessage, setSearchMessage] = useState('')
  const [place, setPlace] = useState(initialPlace)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [unit, setUnit] = useState('C')
  const [refresh, setRefresh] = useState(0)
  const searchRequest = useRef(null)

  // Cancel outdated requests whenever the selected city changes.
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setData(null)
    setError('')
    getForecast(place, controller.signal)
      .then(result => {
        if (!controller.signal.aborted) {
          setData(result)
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setError(err.message || 'Unable to load weather.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })
    return () => controller.abort()
  }, [place, refresh])

  useEffect(() => () => searchRequest.current?.abort(), [])

  async function findCity(event) {
    event.preventDefault()
    searchRequest.current?.abort()
    setPlaces([])
    if (query.trim().length < 2) {
      setSearching(false)
      setSearchMessage('Enter at least two characters.')
      return
    }
    const controller = new AbortController()
    searchRequest.current = controller
    setSearching(true)
    setSearchMessage('')
    try {
      const results = await searchCities(query, controller.signal)
      if (controller.signal.aborted) {
        return
      }
      setPlaces(results)
      if (!results.length) {
        setSearchMessage('No matching city. Try a different name.')
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setSearchMessage('Could not search cities. Check your connection and try again.')
      }
    } finally {
      if (!controller.signal.aborted) {
        setSearching(false)
      }
    }
  }

  function chooseCity(city) {
    setPlace(city)
    setPlaces([])
    setSearchMessage('')
    setQuery('')
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand">
          <span aria-hidden="true">◌</span>
          {' skylens'}
          <span className="dot">.</span>
        </div>
        <div className="unit-toggle" aria-label="Temperature unit">
          <button
            type="button"
            aria-pressed={unit === 'C'}
            onClick={() => setUnit('C')}
          >
            °C
          </button>
          <button
            type="button"
            aria-pressed={unit === 'F'}
            onClick={() => setUnit('F')}
          >
            °F
          </button>
        </div>
      </header>
      <section className="search-area" aria-label="Find a city">
        <form className="search-form" onSubmit={findCity}>
          <label htmlFor="city" className="sr-only">Search for a city</label>
          <input
            id="city"
            type="search"
            value={query}
            placeholder="Find a city — Kolkata, Delhi, London…"
            onChange={event => setQuery(event.target.value)}
          />
          <button type="submit">{searching ? 'Searching…' : 'Search'}</button>
        </form>
        {searchMessage && (
          <p className="search-message" role="status">{searchMessage}</p>
        )}
        {places.length > 0 && (
          <ul className="results" aria-label="Matching cities">
            {places.map(city => (
              <li key={city.id}>
                <button type="button" onClick={() => chooseCity(city)}>
                  {cityLabel(city)}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <div className="status-line">
        <span>{cityLabel(place)}</span>
        <button
          type="button"
          onClick={() => setRefresh(previous => previous + 1)}
          disabled={loading}
        >
          Refresh forecast
        </button>
      </div>
      {loading && (
        <section className="panel loading" role="status">
          <div className="spinner" />
          <h2>Loading weather…</h2>
          <p>Getting current conditions and forecast.</p>
        </section>
      )}
      {error && (
        <section className="panel error" role="alert">
          <h2>Weather unavailable</h2>
          <p>{error}</p>
          <button type="button" onClick={() => setRefresh(value => value + 1)}>
            Try again
          </button>
        </section>
      )}
      {data && (
        <>
          <CurrentWeather place={place} data={data} unit={unit} />
          <Forecast data={data} unit={unit} />
        </>
      )}
      <footer>
        {'Forecast data: '}
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>
        . Geocoding: GeoNames. Weather data requires an internet connection.
      </footer>
    </main>
  )
}
