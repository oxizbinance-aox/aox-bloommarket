// shots.js — deterministic staging for the four screenshots. A shot is a
// real render of the game's own code, with the state set to a fixed,
// chosen moment: ?shot=cover | pests | title | festival in the URL.
// Nothing here is edited or composited afterwards; the browser renders it
// and headless Chrome captures it as-is.

import { plantPlot } from "./crops.js";

// Plant a bed in a chosen pattern: each entry is [plotIndex, cropId, stage].
function stageBed(bed, pattern) {
  for (const [plotIdx, cropId, stage] of pattern) {
    const plot = bed.plots[plotIdx];
    plantPlot(plot, cropId);
    plot.stage = stage;
    plot.water = stage >= 2 ? 2 : 1;
  }
}

// A full, bright garden: every bed planted, crops at all four stages, ripe
// ones ringed, the can full, orders open, bees out.
export function stageCover(S) {
  S.screen = "play";
  S.day = 6; // Summer, day 2 of 4: tomatoes + strawberries pay double
  S.weather = "sunny";
  S.weatherTomorrow = "sunny";
  S.coins = 148;
  S.harvestTotal = 41;
  S.can = 8;
  S.daylight = 0.72;
  S.compost = 2;
  S.seeds = { radish: 5, lettuce: 4, strawberry: 3, tomato: 2, corn: 6, pumpkin: 5 };
  S.basket = { radish: 3, lettuce: 2, strawberry: 4, tomato: 2, corn: 1, pumpkin: 2 };
  S.selectedSeed = 3; // tomato
  S.orders = [
    { crop: "tomato", qty: 3, filled: 2, bonus: 18 },
    { crop: "pumpkin", qty: 2, filled: 0, bonus: 14 },
    { crop: "strawberry", qty: 4, filled: 1, bonus: 22 },
  ];
  const patterns = [
    [[0, "radish", 1], [1, "lettuce", 2], [2, "tomato", 3], [3, "strawberry", 2]],
    [[0, "corn", 2], [1, "pumpkin", 3], [2, "lettuce", 1], [3, "tomato", 3]],
    [[0, "strawberry", 3], [1, "tomato", 2], [2, "radish", 3], [3, "corn", 1]],
    [[0, "lettuce", 3], [1, "radish", 2], [2, "pumpkin", 2], [3, "tomato", 3]],
    [[0, "tomato", 1], [1, "strawberry", 3], [2, "corn", 3], [3, "lettuce", 2]],
    [[0, "pumpkin", 1], [1, "corn", 2], [2, "radish", 3], [3, "radish", 0]],
  ];
  S.beds.forEach((bed, i) => stageBed(bed, patterns[i]));
  // Pip mid-garden, watering, droplets in the air.
  S.gardener.x = 470;
  S.gardener.y = 380;
  S.gardener.dir = 1;
  S.gardener.watering = 2;
  S.ticker = "Summer sun — tomatoes pay double this season!";
  S.nearest = null;
}

// Escalation: autumn pests on the beds — aphids, slugs and a crow — with
// Pip shooing and the wind drying the soil.
export function stagePests(S) {
  S.screen = "play";
  S.day = 10; // Autumn, day 2 of 4: corn + pumpkins pay double
  S.weather = "windy";
  S.weatherTomorrow = "rain";
  S.coins = 96;
  S.harvestTotal = 58;
  S.can = 6;
  S.daylight = 0.55;
  S.compost = 1;
  S.seeds = { radish: 4, lettuce: 3, strawberry: 2, tomato: 2, corn: 5, pumpkin: 3 };
  S.basket = { radish: 2, lettuce: 1, strawberry: 3, tomato: 2, corn: 4, pumpkin: 1 };
  S.selectedSeed = 5; // pumpkin
  S.orders = [
    { crop: "pumpkin", qty: 3, filled: 1, bonus: 18 },
    { crop: "corn", qty: 2, filled: 2, bonus: 14 },
    { crop: "tomato", qty: 3, filled: 0, bonus: 18 },
  ];
  const patterns = [
    [[0, "pumpkin", 3], [1, "corn", 2], [2, "lettuce", 1], [3, "tomato", 3]],
    [[0, "corn", 3], [1, "pumpkin", 2], [2, "radish", 2], [3, "lettuce", 3]],
    [[0, "tomato", 2], [1, "strawberry", 3], [2, "pumpkin", 3], [3, "corn", 1]],
    [[0, "lettuce", 2], [1, "radish", 3], [2, "corn", 3], [3, "pumpkin", 1]],
    [[0, "strawberry", 2], [1, "tomato", 3], [2, "lettuce", 2], [3, "radish", 1]],
    [[0, "pumpkin", 3], [1, "corn", 1], [2, "tomato", 2], [3, "lettuce", 3]],
  ];
  S.beds.forEach((bed, i) => stageBed(bed, patterns[i]));
  // Pests, placed where the eye lands: ripe pumpkins and leafy beds.
  S.beds[0].plots[0].pest = "slug";
  S.beds[1].plots[0].pest = "slug";
  S.beds[2].plots[2].pest = "crow";
  S.beds[3].plots[1].pest = "aphid";
  S.beds[4].plots[1].pest = "aphid";
  S.beds[5].plots[0].pest = "crow";
  S.gardener.x = 470;
  S.gardener.y = 380;
  S.gardener.dir = -1;
  S.gardener.shooing = 2;
  S.ticker = "Slugs are eating the pumpkins! Shoo them before they eat more.";
  S.nearest = null;
}

// Title over a living garden, not an empty field.
export function stageTitle(S) {
  stageCover(S);
  S.screen = "title";
  S.day = 1;
  S.weather = "sunny";
  S.weatherTomorrow = "rain";
  S.coins = 30;
  S.harvestTotal = 0;
  S.can = 10;
  S.bestHarvest = 47;
  S.ticker = "Welcome to Bloommarket! Press ENTER to start your first spring.";
}

// The end: Harvest Festival with the year's numbers big.
export function stageFestival(S) {
  stageCover(S);
  S.screen = "festival";
  S.day = 16;
  S.weather = "sunny";
  S.weatherTomorrow = "festival";
  S.coins = 214;
  S.harvestTotal = 58;
  S.festivalRank = "Green Thumb";
  S.bestSeasonName = "Summer";
  S.seasonHarvest = [12, 22, 18, 6];
  S.ticker = "The year is done — the garden gave its best!";
}

export const STAGES = {
  cover: stageCover,
  pests: stagePests,
  title: stageTitle,
  festival: stageFestival,
};

export function applyShot(S, name) {
  const fn = STAGES[name];
  if (!fn) return false;
  fn(S);
  return true;
}
