import { getCurrentWeather, searchLocations } from "./api/weather-api.js";
import {
  getDisplayPreferences,
  getFavoriteLocations,
  getRecentSearches,
  saveDisplayPreferences,
  saveRecentSearch,
  toggleFavoriteLocation,
} from "./storage.js";

const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#city-search");
const suggestionsElement = document.querySelector("#search-suggestions");
const useLocationButton = document.querySelector("#use-location");
const statusMessage = document.querySelector("#status-message");
const recentSection = document.querySelector("#recent-section");
const recentList = document.querySelector("#recent-list");
const favoriteSection = document.querySelector("#favorite-section");
const favoriteList = document.querySelector("#favorite-list");
const weatherSection = document.querySelector("#weather-section");
const currentWeatherElement = document.querySelector("#current-weather");
const humidityValue = document.querySelector("#humidity-value");
const windValue = document.querySelector("#wind-value");
const pressureValue = document.querySelector("#pressure-value");
const sunriseValue = document.querySelector("#sunrise-value");
const sunsetValue = document.querySelector("#sunset-value");
const daylightDuration = document.querySelector("#daylight-duration");
const hourlyForecastElement = document.querySelector("#hourly-forecast");
const weeklyForecastElement = document.querySelector("#weekly-forecast");
const unitControls = document.querySelector("#unit-controls");

let suggestions = [];
let searchController;
let weatherController;
let searchTimer;
let displayPreferences = getDisplayPreferences();
let selectedPlace;
let selectedWeather;

const WEATHER_CODES = {
  0: { label: "Clear sky", icon: "sun" },
  1: { label: "Mainly clear", icon: "sun-cloud" },
  2: { label: "Partly cloudy", icon: "sun-cloud" },
  3: { label: "Overcast", icon: "cloud" },
  45: { label: "Foggy", icon: "fog" },
  48: { label: "Rime fog", icon: "fog" },
  51: { label: "Light drizzle", icon: "rain" },
  53: { label: "Drizzle", icon: "rain" },
  55: { label: "Heavy drizzle", icon: "rain" },
  56: { label: "Freezing drizzle", icon: "rain" },
  57: { label: "Freezing drizzle", icon: "rain" },
  61: { label: "Light rain", icon: "rain" },
  63: { label: "Rain", icon: "rain" },
  65: { label: "Heavy rain", icon: "rain" },
  66: { label: "Freezing rain", icon: "rain" },
  67: { label: "Freezing rain", icon: "rain" },
  71: { label: "Light snow", icon: "snow" },
  73: { label: "Snow", icon: "snow" },
  75: { label: "Heavy snow", icon: "snow" },
  77: { label: "Snow grains", icon: "snow" },
  80: { label: "Light showers", icon: "rain" },
  81: { label: "Rain showers", icon: "rain" },
  82: { label: "Heavy showers", icon: "rain" },
  85: { label: "Snow showers", icon: "snow" },
  86: { label: "Heavy snow showers", icon: "snow" },
  95: { label: "Thunderstorm", icon: "storm" },
  96: { label: "Thunderstorm with hail", icon: "storm" },
  99: { label: "Thunderstorm with hail", icon: "storm" },
};

const WEATHER_ICONS = {
  sun: `<svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
    <circle cx="60" cy="60" r="23" fill="currentColor"/>
    <g stroke="currentColor" stroke-linecap="round" stroke-width="5">
      <path d="M60 12v11M60 97v11M12 60h11M97 60h11M26 26l8 8M86 86l8 8M94 26l-8 8M34 86l-8 8"/>
    </g>
  </svg>`,
  "sun-cloud": `<svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
    <circle cx="75" cy="38" r="19" fill="currentColor" opacity=".88"/>
    <g stroke="currentColor" stroke-linecap="round" stroke-width="4" opacity=".88">
      <path d="M75 8v8M75 60v8M45 38h8M97 38h8M54 17l6 6M90 53l6 6"/>
    </g>
    <path d="M34 88h50a17 17 0 0 0 0-34 25 25 0 0 0-48-2A18 18 0 0 0 34 88Z" fill="#dbe2ff" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
  </svg>`,
  cloud: `<svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
    <path d="M28 80h62a21 21 0 0 0 0-42 30 30 0 0 0-58-2A22 22 0 0 0 28 80Z" fill="#dbe2ff" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>
  </svg>`,
  fog: `<svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
    <path d="M34 62h49a16 16 0 0 0 0-32 24 24 0 0 0-46-2A17 17 0 0 0 34 62Z" fill="#dbe2ff" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
    <g stroke="currentColor" stroke-linecap="round" stroke-width="4">
      <path d="M23 76h72M32 89h56M42 102h37"/>
    </g>
  </svg>`,
  rain: `<svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
    <path d="M29 66h61a20 20 0 0 0 0-40 29 29 0 0 0-56-2A21 21 0 0 0 29 66Z" fill="#dbe2ff" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
    <g stroke="currentColor" stroke-linecap="round" stroke-width="5">
      <path d="m41 78-6 13M63 78l-6 13M85 78l-6 13"/>
    </g>
  </svg>`,
  snow: `<svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
    <path d="M29 62h61a20 20 0 0 0 0-40 29 29 0 0 0-56-2A21 21 0 0 0 29 62Z" fill="#dbe2ff" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
    <g fill="currentColor">
      <circle cx="40" cy="80" r="4"/><circle cx="63" cy="91" r="4"/><circle cx="84" cy="78" r="4"/>
      <circle cx="49" cy="103" r="3"/><circle cx="78" cy="103" r="3"/>
    </g>
  </svg>`,
  storm: `<svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
    <path d="M29 62h61a20 20 0 0 0 0-40 29 29 0 0 0-56-2A21 21 0 0 0 29 62Z" fill="#dbe2ff" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
    <path d="m64 66-17 25h13l-4 19 23-30H65l8-14Z" fill="#ffd47a" stroke="#ffd47a" stroke-linejoin="round"/>
  </svg>`,
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function placeLabel(place) {
  return [place.name, place.region].filter(Boolean).join(", ");
}

function setStatus(message = "") {
  statusMessage.textContent = message;
}

function hideSuggestions() {
  suggestions = [];
  suggestionsElement.hidden = true;
  suggestionsElement.replaceChildren();
  searchInput.setAttribute("aria-expanded", "false");
}

function showSuggestions(places) {
  suggestions = places;
  suggestionsElement.innerHTML = places.map((place, index) => `
    <button class="suggestion" type="button" role="option" aria-selected="false" data-index="${index}">
      <span class="suggestion__name">${escapeHtml(place.name)}</span>
      <span class="suggestion__region">${escapeHtml(place.region)}</span>
    </button>
  `).join("");
  suggestionsElement.hidden = places.length === 0;
  searchInput.setAttribute("aria-expanded", String(places.length > 0));
}

function renderRecentSearches() {
  const recent = getRecentSearches();
  recentSection.hidden = recent.length === 0;
  recentList.innerHTML = recent.map((place, index) => `
    <button class="recent-chip" type="button" data-index="${index}">
      ${escapeHtml(place.name)}
    </button>
  `).join("");
}

function renderFavoriteLocations() {
  const favorites = getFavoriteLocations();
  favoriteSection.hidden = favorites.length === 0;
  favoriteList.innerHTML = favorites.map((place, index) => `
    <button class="favorite-chip" type="button" data-index="${index}">
      <span aria-hidden="true">★</span> ${escapeHtml(place.name)}
    </button>
  `).join("");
}

function formatWeatherTime(value) {
  const [datePart, timePart] = value.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  const date = new Date(year, month - 1, day, 12);
  const dateLabel = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date);

  return `${dateLabel} · ${timePart} local time`;
}

function weatherForCode(code) {
  return WEATHER_CODES[code] ?? { label: "Current conditions", icon: "cloud" };
}

function formatTemperature(value) {
  const temperature = displayPreferences.temperatureUnit === "f"
    ? (value * 9) / 5 + 32
    : value;
  return `${Math.round(temperature)}°`;
}

function formatWindSpeed(value) {
  const speed = displayPreferences.windUnit === "mph"
    ? value / 1.609344
    : value;
  return String(Math.round(speed));
}

function renderUnitControls() {
  unitControls.querySelectorAll("[data-unit-type]").forEach((button) => {
    const type = button.dataset.unitType;
    const selected = displayPreferences[type === "temperature" ? "temperatureUnit" : "windUnit"];
    button.setAttribute("aria-pressed", String(button.dataset.unitValue === selected));
  });
  document.querySelector("#wind-unit").textContent = displayPreferences.windUnit === "mph"
    ? "mph"
    : "km/h";
}

function formatClockTime(value) {
  return value?.split("T")[1]?.slice(0, 5) ?? "--:--";
}

function formatDaylightDuration(sunrise, sunset) {
  const sunriseTime = sunrise?.split("T")[1];
  const sunsetTime = sunset?.split("T")[1];
  if (!sunriseTime || !sunsetTime) return "--h --m";

  const [sunriseHour, sunriseMinute] = sunriseTime.slice(0, 5).split(":").map(Number);
  const [sunsetHour, sunsetMinute] = sunsetTime.slice(0, 5).split(":").map(Number);
  const sunriseTotal = sunriseHour * 60 + sunriseMinute;
  const sunsetTotal = sunsetHour * 60 + sunsetMinute;
  const duration = sunsetTotal - sunriseTotal;

  if (!Number.isFinite(duration) || duration < 0) return "--h --m";
  return `${Math.floor(duration / 60)}h ${duration % 60}m`;
}

function renderConditions(weather) {
  const today = weather.daily[0];
  humidityValue.textContent = String(Math.round(weather.humidity));
  windValue.textContent = formatWindSpeed(weather.windSpeed);
  pressureValue.textContent = String(Math.round(weather.pressure));
  sunriseValue.textContent = formatClockTime(today.sunrise);
  sunsetValue.textContent = formatClockTime(today.sunset);
  daylightDuration.textContent = formatDaylightDuration(today.sunrise, today.sunset);
}

function formatForecastHour(value) {
  const hour = Number(value.slice(11, 13));
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) return "--";
  if (hour === 0) return "12 AM";
  if (hour === 12) return "12 PM";
  return `${hour % 12} ${hour < 12 ? "AM" : "PM"}`;
}

function renderHourlyForecast(hourly, currentWeather) {
  hourlyForecastElement.innerHTML = hourly.map((hour, index) => {
    const condition = weatherForCode(index === 0 ? currentWeather.weatherCode : hour.weatherCode);
    const temperature = formatTemperature(index === 0 ? currentWeather.temperature : hour.temperature);
    const precipitation = Number.isFinite(hour.precipitationProbability)
      ? `${Math.round(hour.precipitationProbability)}%`
      : "--%";

    return `
      <article class="hourly-item${index === 0 ? " hourly-item--now" : ""}">
        <span class="hourly-item__time">${index === 0 ? "Now" : formatForecastHour(hour.time)}</span>
        <span class="weather-glyph weather-glyph--${condition.icon}" role="img" aria-label="${escapeHtml(condition.label)}">
          ${WEATHER_ICONS[condition.icon]}
        </span>
        <span class="hourly-item__temperature">${temperature}</span>
        <span class="hourly-item__rain">${precipitation}</span>
      </article>
    `;
  }).join("");
}

function formatForecastDay(value, index) {
  if (index === 0) return "Today";
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day, 12);
  return new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(date);
}

function renderDailyForecast(daily) {
  weeklyForecastElement.innerHTML = daily.map((day, index) => {
    const condition = weatherForCode(day.weatherCode);
    const high = formatTemperature(day.high);
    const low = formatTemperature(day.low);

    return `
      <article class="weekly-item${index === 0 ? " weekly-item--today" : ""}">
        <span class="weekly-item__day">${formatForecastDay(day.date, index)}</span>
        <span class="weather-glyph weather-glyph--small weather-glyph--${condition.icon}" role="img" aria-label="${escapeHtml(condition.label)}">
          ${WEATHER_ICONS[condition.icon]}
        </span>
        <span class="weekly-item__condition">${escapeHtml(condition.label)}</span>
        <span class="weekly-item__high">${high}</span>
        <span class="weekly-item__low">${low}</span>
      </article>
    `;
  }).join("");
}

function renderWeather(place, weather) {
  const condition = weatherForCode(weather.weatherCode);
  const temperature = formatTemperature(weather.temperature);
  const feelsLike = formatTemperature(weather.feelsLike);
  const high = formatTemperature(weather.high);
  const low = formatTemperature(weather.low);
  const unit = displayPreferences.temperatureUnit === "f" ? "F" : "C";
  const isFavorite = getFavoriteLocations().some((favorite) => favorite.id === place.id);

  currentWeatherElement.innerHTML = `
    <div class="weather-card__main">
      <p class="weather-card__location">${escapeHtml(placeLabel(place))}</p>
      <p class="weather-card__date">${escapeHtml(formatWeatherTime(weather.time))}</p>
      <p class="weather-card__temperature">${temperature}</p>
      <p class="weather-card__condition">${escapeHtml(condition.label)}</p>
      <p class="weather-card__feels">Feels like ${feelsLike}${unit}</p>
    </div>
    <div class="weather-card__icon" role="img" aria-label="${escapeHtml(condition.label)}">
      ${WEATHER_ICONS[condition.icon]}
    </div>
    <div class="weather-card__range" aria-label="Today's temperature range">
      <span>H: ${high}</span>
      <span>L: ${low}</span>
    </div>
    <button
      class="weather-card__favorite"
      type="button"
      aria-pressed="${isFavorite}"
      aria-label="${isFavorite ? "Remove" : "Add"} ${escapeHtml(place.name)} ${isFavorite ? "from" : "to"} favorites"
      title="${isFavorite ? "Remove from" : "Add to"} favorites"
    >
      <svg viewBox="0 0 24 24" fill="${isFavorite ? "currentColor" : "none"}" aria-hidden="true">
        <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
      </svg>
      <span>${isFavorite ? "Saved" : "Save"}</span>
    </button>
  `;
  renderConditions(weather);
  renderHourlyForecast(weather.hourly, weather);
  renderDailyForecast(weather.daily);
  renderUnitControls();
  weatherSection.hidden = false;
}

currentWeatherElement.addEventListener("click", (event) => {
  if (!event.target.closest(".weather-card__favorite") || !selectedPlace) return;

  const result = toggleFavoriteLocation(selectedPlace);
  renderFavoriteLocations();

  if (result.limitReached) {
    setStatus("You can save up to five favorite locations.");
    return;
  }

  renderWeather(selectedPlace, selectedWeather);
  setStatus(result.isFavorite
    ? `${selectedPlace.name} added to favorites.`
    : `${selectedPlace.name} removed from favorites.`);
});

async function loadWeather(place) {
  weatherController?.abort();
  const controller = new AbortController();
  weatherController = controller;
  setStatus(`Getting the weather for ${place.name}...`);
  useLocationButton.disabled = true;

  try {
    const weather = await getCurrentWeather(place, controller.signal);
    selectedPlace = place;
    selectedWeather = weather;
    renderWeather(place, weather);
    saveRecentSearch(place);
    renderRecentSearches();
    setStatus("");
  } catch (error) {
    if (error.name !== "AbortError") {
      setStatus(error.message || "Weather could not be loaded. Please try again.");
    }
  } finally {
    if (weatherController === controller) useLocationButton.disabled = false;
  }
}

unitControls.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-unit-type]");
  if (!button) return;

  const preference = button.dataset.unitType === "temperature"
    ? "temperatureUnit"
    : "windUnit";
  displayPreferences = saveDisplayPreferences({
    ...displayPreferences,
    [preference]: button.dataset.unitValue,
  });
  renderUnitControls();
  if (selectedPlace && selectedWeather) renderWeather(selectedPlace, selectedWeather);
});

async function findLocations(query) {
  searchController?.abort();
  searchController = new AbortController();
  setStatus("Searching for places...");

  try {
    const places = await searchLocations(query, searchController.signal);
    showSuggestions(places);
    setStatus(places.length ? "" : "No matching places found. Try another spelling.");
  } catch (error) {
    if (error.name !== "AbortError") {
      hideSuggestions();
      setStatus(error.message || "City search is unavailable. Please try again.");
    }
  }
}

searchInput.addEventListener("input", () => {
  window.clearTimeout(searchTimer);
  const query = searchInput.value.trim();

  if (query.length < 2) {
    searchController?.abort();
    hideSuggestions();
    setStatus("");
    return;
  }

  searchTimer = window.setTimeout(() => findLocations(query), 300);
});

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  window.clearTimeout(searchTimer);
  const query = searchInput.value.trim();

  if (query.length < 2) {
    setStatus("Enter at least two letters to search for a city.");
    searchInput.focus();
    return;
  }

  await findLocations(query);
  const firstSuggestion = suggestions[0];
  if (firstSuggestion) {
    hideSuggestions();
    await loadWeather(firstSuggestion);
  }
});

suggestionsElement.addEventListener("click", (event) => {
  const button = event.target.closest("[data-index]");
  if (!button) return;

  const place = suggestions[Number(button.dataset.index)];
  if (!place) return;

  searchInput.value = place.name;
  hideSuggestions();
  loadWeather(place);
});

searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    hideSuggestions();
  } else if (event.key === "ArrowDown" && suggestions.length) {
    event.preventDefault();
    suggestionsElement.querySelector("button")?.focus();
  }
});

suggestionsElement.addEventListener("keydown", (event) => {
  const options = [...suggestionsElement.querySelectorAll("button")];
  const currentIndex = options.indexOf(document.activeElement);

  if (event.key === "ArrowDown") {
    event.preventDefault();
    options[Math.min(currentIndex + 1, options.length - 1)]?.focus();
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    if (currentIndex <= 0) searchInput.focus();
    else options[currentIndex - 1]?.focus();
  } else if (event.key === "Escape") {
    hideSuggestions();
    searchInput.focus();
  }
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".search")) hideSuggestions();
});

recentList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-index]");
  if (!button) return;

  const place = getRecentSearches()[Number(button.dataset.index)];
  if (place) loadWeather(place);
});

favoriteList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-index]");
  if (!button) return;

  const place = getFavoriteLocations()[Number(button.dataset.index)];
  if (place) loadWeather(place);
});

useLocationButton.addEventListener("click", () => {
  if (!navigator.geolocation) {
    setStatus("Location access is not available in this browser.");
    return;
  }

  setStatus("Finding your location...");
  useLocationButton.disabled = true;
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      const place = {
        id: `${coords.latitude},${coords.longitude}`,
        name: "Your location",
        region: "",
        latitude: coords.latitude,
        longitude: coords.longitude,
      };
      loadWeather(place);
    },
    (error) => {
      useLocationButton.disabled = false;
      const message = error.code === error.PERMISSION_DENIED
        ? "Location permission was denied. You can search for a city instead."
        : "Your location could not be found. Please search for a city.";
      setStatus(message);
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
  );
});

renderRecentSearches();
renderFavoriteLocations();
renderUnitControls();

const lastSearchedPlace = getRecentSearches()[0];
if (lastSearchedPlace) loadWeather(lastSearchedPlace);
