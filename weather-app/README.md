# Skylens — Weather App

A responsive React app for finding current conditions and five-day weather forecasts. The default city is Kolkata; the app does not request the user's location.

## Features

- Search for a city by name and select a matching result.
- Display temperature, apparent temperature, humidity and wind.
- View daily highs, lows, weather conditions and precipitation chance.
- Switch between Celsius and Fahrenheit.
- Refresh the forecast manually.
- Handle loading, not-found and network-error states.

## Run

From the root, run `npm install` and `npm run dev:weather`. Build this app separately with `npm run build --workspace weather-app`.

## How the code works

- `src/api.js` calls the Open-Meteo geocoding and forecast endpoints using fetch and supports abort signals.
- `src/App.jsx` manages the selected city, current forecast, loading state, search results and unit preference.
- `src/weather.js` converts temperatures and maps weather codes to descriptions.
- `test/weather.test.js` checks temperature conversion, weather codes and API behavior using mocked responses.

Weather data comes from [Open-Meteo](https://open-meteo.com/) and location information from GeoNames. Internet access is required. This is an educational non-commercial project; read the provider's [API documentation](https://open-meteo.com/en/docs) and usage terms before other uses.

Try adding a recent-city history or an hourly forecast as your next practice exercise.
