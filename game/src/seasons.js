// seasons.js — the year clock: which season a day belongs to, the weather
// that day brings, and what the weather does to the garden. The season
// calendar strip in the HUD reads straight from here.

import { SEASONS, DAYS_PER_SEASON, TOTAL_DAYS } from "./config.js";

export const seasonOfDay = (day) =>
  Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));

export const dayInSeason = (day) => ((day - 1) % DAYS_PER_SEASON) + 1;

export const seasonOf = (day) => SEASONS[seasonOfDay(day)];

// Weather is drawn from the season's own list, one entry per day of the
// season, so the forecast is honest: tomorrow's weather is already known.
export const weatherOfDay = (day) => {
  const s = seasonOf(day);
  return s.weather[dayInSeason(day) - 1];
};

export const weatherTomorrow = (day) =>
  day >= TOTAL_DAYS ? "festival" : weatherOfDay(day + 1);

export const WEATHER = {
  sunny: { icon: "☀", label: "Sunny", line: "soil dries fast — water often" },
  rain: { icon: "🌧", label: "Rain", line: "every bed watered for free!" },
  windy: { icon: "🍃", label: "Windy", line: "wind dries the soil out" },
  frost: { icon: "❄", label: "Frost", line: "sprouts freeze unless the crop is hardy" },
  festival: { icon: "🎉", label: "Festival", line: "tomorrow: the Harvest Festival!" },
};

export const weatherInfo = (w) => WEATHER[w] ?? WEATHER.sunny;

// A crop's stall price doubles in its favourite season; nothing doubles in
// winter, which is the trade-off for planting late.
export const isFavoured = (crop, day) => seasonOf(day).fav.includes(crop.id);

export const stallPrice = (crop, day) =>
  isFavoured(crop, day) ? crop.price * 2 : crop.price;

// The four-chip season calendar: each season's name and four day-dots, the
// current day filled in. Rendered by render.js, data from here.
export function seasonCalendar(day) {
  return SEASONS.map((s, i) => ({
    name: s.name,
    color: s.color,
    dark: s.dark,
    active: i === seasonOfDay(day),
    done: i < seasonOfDay(day),
    dayDots: [1, 2, 3, 4].map((d) => ({
      filled: i < seasonOfDay(day) || (i === seasonOfDay(day) && d <= dayInSeason(day)),
      current: i === seasonOfDay(day) && d === dayInSeason(day),
    })),
  }));
}
