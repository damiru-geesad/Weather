const RECENT_SEARCHES_KEY = "atmos.recent-searches";
const MAX_RECENT_SEARCHES = 5;
const DISPLAY_PREFERENCES_KEY = "atmos.display-preferences";
const FAVORITE_LOCATIONS_KEY = "atmos.favorite-locations";
const MAX_FAVORITE_LOCATIONS = 5;

export function getDisplayPreferences() {
  const defaults = { temperatureUnit: "c", windUnit: "kmh" };

  try {
    const saved = window.localStorage.getItem(DISPLAY_PREFERENCES_KEY);
    if (!saved) return defaults;

    const parsed = JSON.parse(saved);
    return {
      temperatureUnit: parsed.temperatureUnit === "f" ? "f" : "c",
      windUnit: parsed.windUnit === "mph" ? "mph" : "kmh",
    };
  } catch (error) {
    console.warn("Display preferences could not be read from browser storage.", error);
    return defaults;
  }
}

export function saveDisplayPreferences(preferences) {
  const saved = {
    temperatureUnit: preferences.temperatureUnit === "f" ? "f" : "c",
    windUnit: preferences.windUnit === "mph" ? "mph" : "kmh",
  };

  try {
    window.localStorage.setItem(DISPLAY_PREFERENCES_KEY, JSON.stringify(saved));
  } catch (error) {
    console.warn("Display preferences could not be saved in browser storage.", error);
  }

  return saved;
}

function readRecentSearches() {
  try {
    const saved = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn("Recent searches could not be read from browser storage.", error);
    return [];
  }
}

export function getRecentSearches() {
  return readRecentSearches();
}

export function saveRecentSearch(location) {
  const existing = readRecentSearches().filter((place) => place.id !== location.id);
  const recent = [location, ...existing].slice(0, MAX_RECENT_SEARCHES);

  try {
    window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(recent));
  } catch (error) {
    console.warn("Recent searches could not be saved in browser storage.", error);
  }

  return recent;
}

export function getFavoriteLocations() {
  try {
    const saved = window.localStorage.getItem(FAVORITE_LOCATIONS_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn("Favorite locations could not be read from browser storage.", error);
    return [];
  }
}

export function toggleFavoriteLocation(location) {
  const favorites = getFavoriteLocations();
  const alreadySaved = favorites.some((place) => place.id === location.id);
  if (!alreadySaved && favorites.length >= MAX_FAVORITE_LOCATIONS) {
    return { favorites, isFavorite: false, limitReached: true };
  }

  const updatedFavorites = alreadySaved
    ? favorites.filter((place) => place.id !== location.id)
    : [location, ...favorites];

  try {
    window.localStorage.setItem(FAVORITE_LOCATIONS_KEY, JSON.stringify(updatedFavorites));
  } catch (error) {
    console.warn("Favorite locations could not be saved in browser storage.", error);
  }

  return { favorites: updatedFavorites, isFavorite: !alreadySaved, limitReached: false };
}
