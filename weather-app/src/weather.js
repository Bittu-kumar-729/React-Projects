export function condition(code, day = true) {
  if (code === 0) {
    return { text: 'Clear sky', icon: day ? '☀️' : '🌙' }
  }
  if (code === 1 || code === 2) {
    return { text: 'Partly cloudy', icon: day ? '🌤️' : '☁️' }
  }
  if (code === 3) {
    return { text: 'Overcast', icon: '☁️' }
  }
  if (code === 45 || code === 48) {
    return { text: 'Fog', icon: '🌫️' }
  }
  if ([51, 53, 55, 56, 57].includes(code)) {
    return { text: 'Drizzle', icon: '🌦️' }
  }
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return { text: 'Rain', icon: '🌧️' }
  }
  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return { text: 'Snow', icon: '🌨️' }
  }
  if ([95, 96, 99].includes(code)) {
    return { text: 'Thunderstorm', icon: '⛈️' }
  }
  return { text: 'Unknown conditions', icon: '—' }
}

export function temperature(celsius, unit = 'C') {
  if (typeof celsius !== 'number' || !Number.isFinite(celsius)) {
    return '—'
  }
  return Math.round(unit === 'F' ? celsius * 9 / 5 + 32 : celsius) + '°' + unit
}

export function localDay(date) {
  return new Date(date + 'T12:00:00').toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function cityLabel(place) {
  return [
    ...new Set([place.name, place.admin1, place.country].filter(Boolean)),
  ].join(', ')
}

export function currentTime(time) {
  return typeof time === 'string' ? time.replace('T', ' · ') : 'Unavailable'
}
