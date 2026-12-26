const geocoding = 'https://geocoding-api.open-meteo.com/v1/search'
const forecast = 'https://api.open-meteo.com/v1/forecast'

async function getJson(url, signal) {
  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error('Weather service returned HTTP ' + response.status + '.')
  }
  return response.json()
}

export async function searchCities(query, signal) {
  const name = query.trim()
  if (name.length < 2) {
    return []
  }
  const params = new URLSearchParams({
    name,
    count: '6',
    language: 'en',
    format: 'json',
  })
  const data = await getJson(geocoding + '?' + params, signal)
  return (data.results || []).filter(place =>
    Number.isFinite(place.latitude) && Number.isFinite(place.longitude)
  )
}

export async function getForecast(place, signal) {
  const params = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    forecast_days: '5',
    timezone: 'auto',
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
  })
  const data = await getJson(forecast + '?' + params, signal)
  if (!data.current || !data.daily || !Array.isArray(data.daily.time)) {
    throw new Error('The forecast response was incomplete.')
  }
  return data
}
