import test from 'node:test'
import assert from 'node:assert/strict'
import { cityLabel, condition, temperature } from '../src/weather.js'
import { getForecast, searchCities } from '../src/api.js'

test('converts and formats temperatures', () => {
  assert.equal(temperature(0, 'F'), '32°F')
  assert.equal(temperature(25.2, 'C'), '25°C')
  assert.equal(temperature(null, 'C'), '—')
})

test('maps common weather conditions and unknown values', () => {
  assert.equal(condition(0, false).icon, '🌙')
  assert.equal(condition(61).text, 'Rain')
  assert.equal(condition(95).text, 'Thunderstorm')
  assert.equal(condition(123).text, 'Unknown conditions')
})

test('city label avoids repeated or missing fields', () => {
  assert.equal(
    cityLabel({ name: 'Kolkata', admin1: 'West Bengal', country: 'India' }),
    'Kolkata, West Bengal, India',
  )
  assert.equal(cityLabel({ name: 'Singapore', country: 'Singapore' }), 'Singapore')
})

test('geocoding encodes inputs and reports results', async t => {
  t.mock.method(globalThis, 'fetch', async url => {
    assert.equal(new URL(url).searchParams.get('name'), 'New Delhi')
    return {
      ok: true,
      json: async () => ({
        results: [
          { id: 1, name: 'New Delhi', latitude: 28.6, longitude: 77.2 },
        ],
      }),
    }
  })
  assert.equal((await searchCities(' New Delhi '))[0].name, 'New Delhi')
  assert.deepEqual(await searchCities(' '), [])
})

test('forecast uses documented current and daily parameters', async t => {
  t.mock.method(globalThis, 'fetch', async url => {
    const params = new URL(url).searchParams
    assert.equal(params.get('latitude'), '22.57')
    assert.equal(params.get('forecast_days'), '5')
    assert.match(params.get('current'), /temperature_2m/)
    assert.match(params.get('daily'), /temperature_2m_max/)
    return {
      ok: true,
      json: async () => ({
        current: { temperature_2m: 24 },
        daily: { time: ['2026-01-01'] },
      }),
    }
  })
  assert.equal(
    (await getForecast({ latitude: 22.57, longitude: 88.36 })).current.temperature_2m,
    24,
  )
})

test('handles HTTP errors and incomplete forecast data', async t => {
  const mock = t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 503 }))
  await assert.rejects(getForecast({ latitude: 1, longitude: 2 }), /HTTP 503/)
  mock.mock.mockImplementation(async () => ({ ok: true, json: async () => ({}) }))
  await assert.rejects(getForecast({ latitude: 1, longitude: 2 }), /incomplete/)
})
