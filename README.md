# Atmos Weather

A responsive weather dashboard built with HTML, CSS, and vanilla JavaScript. It uses Open-Meteo for weather and geocoding data.

## Project structure

```text
weather-app/
├── index.html
├── README.md
├── css/
│   └── styles.css
└── js/
    ├── app.js
    ├── api/
    │   └── weather-api.js
    └── storage.js
```

## File responsibilities

- **`index.html`** — Page structure and accessible dashboard sections. It loads the stylesheet and JavaScript entry point.
- **`css/styles.css`** — Design tokens, component styles, responsive layouts, and motion preferences.
- **`js/app.js`** — Browser entry point. Connects UI events and state to the API and storage modules, and renders the dashboard.
- **`js/api/weather-api.js`** — Open-Meteo requests, input validation, and normalization of location, current, hourly, and daily weather responses.
- **`js/storage.js`** — Reads and saves recent searches, favorites, and display-unit preferences in browser local storage.
- **`README.md`** — Project overview, structure, setup, and current implementation scope.

## Run locally

Because the JavaScript uses ES modules, open the project through a local web server rather than directly as a `file://` URL. For example, from the project directory:

```sh
python -m http.server 8000
```

Then visit `http://localhost:8000`. You can also use the VS Code Live Server extension.

## Current scope

The project includes city search, current weather, a 24-hour forecast, a 7-day forecast, humidity, wind speed, pressure, sunrise/sunset, recent searches, favorite locations, and saved temperature/wind unit preferences. The most recently searched location is restored on the next visit. Location access is only requested when the user selects the location button.

The API module owns Open-Meteo requests and response normalization; `app.js` renders the returned data and handles interactions. Forecasts are fetched directly from Open-Meteo, so they require an internet connection.
