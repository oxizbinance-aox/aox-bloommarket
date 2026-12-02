// crops.js — what grows in a plot: planting, growth stages, and the night
// rules that turn water, food and weather into growth (or into loss).
// Stages: 0 seed, 1 sprout, 2 leafy / flowering, 3 ripe and ready to pick.

import { cropById, TOTAL_DAYS } from "./config.js";

export const STAGE_NAMES = ["seed", "sprout", "leafy", "ripe"];

// A plot: { crop: id|null, stage: 0..3, growth: days of progress,
// water: 0 dry, 1 moist, 2 soaked, pest: null|'aphid'|'slug'|'crow',
// fed: compost was given today }
export function emptyPlot() {
  return { crop: null, stage: 0, growth: 0, water: 0, pest: null, fed: false };
}

export function plantPlot(plot, cropId) {
  plot.crop = cropId;
  plot.stage = 0;
  plot.growth = 0;
  plot.pest = null;
  plot.fed = false;
}

export function waterPlot(plot) {
  plot.water = Math.min(2, plot.water + 1);
}

export function feedPlot(plot) {
  // Compost feed jumps a crop one whole stage at once, even today.
  if (!plot.crop || plot.stage >= 3) return false;
  plot.stage += 1;
  plot.growth = 0;
  plot.fed = true;
  return true;
}

// How many days of growth a stage needs: stage 0->1 is one watered day,
// later stages take the crop's own schedule spread across its days.
function daysForStage(crop, stage) {
  if (stage === 0) return 1;
  return Math.max(1, Math.round(crop.days / 3));
}

// Overnight growth for one plot. Returns a note for the day summary, or
// null when nothing worth saying happened. Water is what makes a crop grow:
// a dry plot stalls, a watered one advances; bees hurry flowering crops;
// frost kills a non-hardy sprout; pests eat a stage instead of growing.
export function growOvernight(plot, ctx) {
  // ctx: { day, weather, beesBoost, pestAte }
  if (!plot.crop) return null;
  const crop = cropById(plot.crop);

  if (plot.pest) {
    // A pest eats one stage of growth overnight, then leaves.
    plot.stage = Math.max(0, plot.stage - 1);
    plot.growth = 0;
    const eaten = plot.pest;
    plot.pest = null;
    return `${eaten} ate the ${crop.name.toLowerCase()}`;
  }
  if (ctx.weather === "frost" && plot.stage === 1 && !crop.hardy) {
    plot.crop = null;
    plot.stage = 0;
    plot.growth = 0;
    return `frost killed the ${crop.name.toLowerCase()} sprout`;
  }
  if (plot.water === 0) {
    plot.water = 0;
    return null; // dry soil: nothing grows, nothing dies
  }
  let gain = 1;
  if (ctx.beesBoost && plot.stage === 2) gain += 1; // bees hurry flowering
  if (plot.fed) gain += 1;
  plot.growth += gain;
  plot.water = Math.max(0, plot.water - 1); // soil dries a little overnight
  plot.fed = false;
  while (plot.stage < 3 && plot.growth >= daysForStage(crop, plot.stage)) {
    plot.growth -= daysForStage(crop, plot.stage);
    plot.stage += 1;
  }
  if (plot.stage >= 3) {
    plot.stage = 3;
    plot.growth = 0;
    return `${crop.name} is ripe!`;
  }
  return null;
}

export function harvestPlot(plot) {
  if (!plot.crop || plot.stage < 3) return null;
  const id = plot.crop;
  plot.crop = null;
  plot.stage = 0;
  plot.growth = 0;
  plot.water = 0;
  plot.pest = null;
  return id;
}

export const isRipe = (plot) => !!plot.crop && plot.stage === 3;
export const isEmpty = (plot) => !plot.crop;
export const needsWater = (plot) => !!plot.crop && plot.stage < 3 && plot.water === 0;
