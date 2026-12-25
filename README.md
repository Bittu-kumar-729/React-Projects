# React Projects

Two independent React applications for practising component design, state management, browser storage, asynchronous JavaScript, and responsive layouts.

| Application | What it does |
| --- | --- |
| [Daylist — Task Manager](task-manager/) | Create, edit, complete, delete, search and filter tasks, with due dates, priorities and browser storage. |
| [Skylens — Weather App](weather-app/) | Search for a city and view current conditions, a five-day forecast, humidity, wind and temperature in Celsius or Fahrenheit. |

## Getting started

Requirements: Node.js 22.12 or later and npm.

```bash
git clone https://github.com/Bittu-kumar-729/React-Projects.git
cd React-Projects
npm install
```

Run one application at a time:

```bash
npm run dev:tasks
# or
npm run dev:weather
```

Open the local address printed by Vite. The weather app needs an internet connection to fetch data from the Open-Meteo API; no API key is used for this educational, non-commercial project.

Run the included tests and build both applications:

```bash
npm test
npm run build
```

Each app has its own source, styling and test directory. Start with the app's README to understand the implementation and try the suggested extensions.
