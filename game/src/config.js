// config.js — Bloommarket's numbers in one place: canvas, layout, crops,
// seasons, prices and tuning. Nothing here draws or plays; it only says what
// the game is made of, so a balance change is one edit here.

export const VIEW = { w: 1280, h: 720 };

// Layout: HUD on top, a thin weather/order strip under it, the garden in the
// middle-left, the market rail on the right, controls along the bottom.
export const LAYOUT = {
  hudH: 84,
  stripH: 34,
  garden: { x: 20, y: 128, w: 920, h: 512 },
  rail: { x: 956, y: 128, w: 304, h: 512 },
  bottomH: 72,
  bedCols: 3,
  bedRows: 2,
  bedGapX: 16,
  bedGapY: 18,
  plotsPerBed: 4, // 2 x 2 plots inside every bed
};

// Six crops. daysToRipe is the payoff schedule: radish is fast and cheap,
// pumpkin is slow and rich. favSeason pays double at the stall.
export const CROPS = [
  { id: "radish", name: "Radish", days: 1, price: 4, seedCost: 2, color: "#e14b5a", leaf: "#3f9e4d", favSeason: 0, hardy: true },
  { id: "lettuce", name: "Lettuce", days: 2, price: 7, seedCost: 3, color: "#7ec850", leaf: "#4da53f", favSeason: 0, hardy: true },
  { id: "strawberry", name: "Strawberry", days: 3, price: 12, seedCost: 5, color: "#ef4d6d", leaf: "#3f9e4d", favSeason: 1, hardy: false },
  { id: "tomato", name: "Tomato", days: 3, price: 14, seedCost: 6, color: "#e8382f", leaf: "#2f8f3a", favSeason: 1, hardy: false },
  { id: "corn", name: "Corn", days: 4, price: 18, seedCost: 7, color: "#ffc93c", leaf: "#57a83e", favSeason: 2, hardy: false },
  { id: "pumpkin", name: "Pumpkin", days: 5, price: 26, seedCost: 9, color: "#f07f13", leaf: "#3d8b37", favSeason: 2, hardy: false },
];

export const cropById = (id) => CROPS.find((c) => c.id === id);
export const cropIndex = (id) => CROPS.findIndex((c) => c.id === id);

// Four seasons, four days each, sixteen days a year. Each season favours two
// crops (double stall price) and brings its own weather and trouble.
export const SEASONS = [
  { name: "Spring", color: "#8fd07a", dark: "#3f7a34", fav: ["radish", "lettuce"], line: "Radish & Lettuce thrive", short: "Radish & Lettuce thrive", weather: ["sunny", "rain", "sunny", "rain"] },
  { name: "Summer", color: "#ffd23f", dark: "#8a6d00", fav: ["strawberry", "tomato"], line: "Strawberries & Tomatoes pay double", short: "Tomatoes pay double", weather: ["sunny", "sunny", "windy", "sunny"] },
  { name: "Autumn", color: "#f09a3e", dark: "#8a4d12", fav: ["corn", "pumpkin"], line: "Corn & Pumpkins pay double", short: "Pumpkins pay double", weather: ["windy", "rain", "windy", "sunny"] },
  { name: "Winter", color: "#9fd4ef", dark: "#2b5d7a", fav: [], line: "Frost kills sprouts — hardy crops only", short: "Frost kills sprouts", weather: ["frost", "sunny", "frost", "windy"] },
];

export const DAYS_PER_SEASON = 4;
export const TOTAL_DAYS = 16;
export const DAY_SECONDS = 45; // real seconds of daylight per day
export const CAN_MAX = 10; // waters the can holds; refills each morning, rain refills too
export const START_COINS = 30;
export const START_SEEDS = { radish: 4, lettuce: 3, strawberry: 2, tomato: 2, corn: 1, pumpkin: 1 };

// Market orders: the stall wants a crop, a count, and pays a bonus on top of
// the stall price when the basket fills it. Three fresh orders every morning.
export const ORDERS_PER_DAY = 3;

// Festival ranks, by final harvest count.
export const RANKS = [
  { min: 120, title: "Master Gardener" },
  { min: 85, title: "Market Star" },
  { min: 50, title: "Green Thumb" },
  { min: 0, title: "Sprout" },
];

export const rankFor = (harvest) =>
  RANKS.find((r) => harvest >= r.min)?.title ?? "Sprout";
