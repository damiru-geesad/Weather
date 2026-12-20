const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

async function fetchJson(url, signal) {
  let response;

  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("Could not connect to Open-Meteo. Check your internet connection and try again.");
  }

  if (!response.ok) {
    throw new Error(`Weather service returned ${response.status}. Please try again.`);
  }

  let data;
  try {
    data = await response.json();
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("Open-Meteo returned an unreadable response. Please try again.");
  }

  if (data?.error) {
    throw new Error(data.reason || "Open-Meteo could not return weather data for this location.");
  }

  return data;
}

export async function searchLocations(query, signal) {
  const params = new URLSearchParams({
    name: query.trim(),
    count: "5",
    language: "en",
    format: "json",
  });
  const data = await fetchJson(`${GEOCODING_URL}?${params}`, signal);

  return (data.results ?? []).map((place) => ({
    id: `${place.latitude},${place.longitude}`,
    name: place.name,
    region: [place.admin1, place.country].filter(Boolean).join(", "),
    latitude: place.latitude,
    longitude: place.longitude,
  }));
}

export async function getCurrentWeather(location, signal) {
  const latitude = Number(location.latitude);
  const longitude = Number(location.longitude);

  if (
    !Number.isFinite(latitude)
    || !Number.isFinite(longitude)
    || latitude < -90
    || latitude > 90
    || longitude < -180
    || longitude > 180
  ) {
    throw new Error("Please choose a valid location and try again.");
  }

  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: [
      "temperature_2m",
      "apparent_temperature",
      "is_day",
      "weather_code",
      "relative_humidity_2m",
      "wind_speed_10m",
      "surface_pressure",
    ].join(","),
    hourly: [
      "temperature_2m",
      "weather_code",
      "precipitation_probability",
    ].join(","),
    daily: [
      "temperature_2m_max",
      "temperature_2m_min",
      "weather_code",
      "sunrise",
      "sunset",
    ].join(","),
    timezone: "auto",
    forecast_days: "7",
    temperature_unit: "celsius",
    wind_speed_unit: "kmh",
  });
  const data = await fetchJson(`${FORECAST_URL}?${params}`, signal);

  const currentValues = [
    data.current?.temperature_2m,
    data.current?.apparent_temperature,
    data.current?.weather_code,
    data.current?.relative_humidity_2m,
    data.current?.wind_speed_10m,
    data.current?.surface_pressure,
    data.daily?.temperature_2m_max?.[0],
    data.daily?.temperature_2m_min?.[0],
  ];
  const dailyFields = [
    data.daily?.time,
    data.daily?.temperature_2m_max,
    data.daily?.temperature_2m_min,
    data.daily?.weather_code,
    data.daily?.sunrise,
    data.daily?.sunset,
  ];
  const hasSevenDays = dailyFields.every((field) => Array.isArray(field) && field.length >= 7);
  const hourlyFields = [
    data.hourly?.time,
    data.hourly?.temperature_2m,
    data.hourly?.weather_code,
    data.hourly?.precipitation_probability,
  ];
  const hasHourlyData = hourlyFields.every((field) => Array.isArray(field) && field.length >= 24)
    && hourlyFields.every((field) => field.length === hourlyFields[0].length)
    && hourlyFields[0].every((time) => typeof time === "string");

  if (
    typeof data.current?.time !== "string"
    || !currentValues.every(Number.isFinite)
    || !hasSevenDays
    || !hasHourlyData
  ) {
    throw new Error("Weather data was incomplete. Please try another city.");
  }

  const currentHour = data.current.time.slice(0, 13);
  const currentHourIndex = data.hourly.time.findIndex((time) => time.startsWith(currentHour));
  const hourlyStart = currentHourIndex >= 0 ? currentHourIndex : 0;
  const hourlyForecast = data.hourly.time
    .slice(hourlyStart, hourlyStart + 24)
    .map((time, index) => {
      const forecastIndex = hourlyStart + index;

      return {
        time,
        temperature: data.hourly.temperature_2m[forecastIndex],
        weatherCode: data.hourly.weather_code[forecastIndex],
        precipitationProbability: data.hourly.precipitation_probability[forecastIndex],
      };
    });
  const dailyForecast = data.daily.time.slice(0, 7).map((date, index) => ({
    date,
    high: data.daily.temperature_2m_max[index],
    low: data.daily.temperature_2m_min[index],
    weatherCode: data.daily.weather_code[index],
    sunrise: data.daily.sunrise[index],
    sunset: data.daily.sunset[index],
  }));
  const validHourlyForecast = hourlyForecast.length === 24
    && hourlyForecast.every((hour) => (
      typeof hour.time === "string"
      && Number.isFinite(hour.temperature)
      && Number.isFinite(hour.weatherCode)
      && (hour.precipitationProbability === null || Number.isFinite(hour.precipitationProbability))
    ));
  const validDailyForecast = dailyForecast.length === 7
    && dailyForecast.every((day) => (
      typeof day.date === "string"
      && Number.isFinite(day.high)
      && Number.isFinite(day.low)
      && Number.isFinite(day.weatherCode)
    ));

  if (!validHourlyForecast || !validDailyForecast) {
    throw new Error("Weather data was incomplete. Please try another city.");
  }

  return {
    temperature: data.current.temperature_2m,
    feelsLike: data.current.apparent_temperature,
    weatherCode: data.current.weather_code,
    isDay: Boolean(data.current.is_day),
    time: data.current.time,
    high: data.daily.temperature_2m_max?.[0],
    low: data.daily.temperature_2m_min?.[0],
    humidity: data.current.relative_humidity_2m,
    windSpeed: data.current.wind_speed_10m,
    pressure: data.current.surface_pressure,
    hourly: hourlyForecast,
    daily: dailyForecast.slice(0, 7),
  };
}
