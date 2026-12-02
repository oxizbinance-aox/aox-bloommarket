// compost.js — the compost bin: yesterday's harvest becomes today's food.
// Three basket crops go in, one feed comes out; feed jumps any growing crop
// a whole stage at once. It is the catch-up for a bed that fell behind.

import { basketCount } from "./economy.js";
import { feedPlot } from "./crops.js";

export const COMPOST_COST = 3; // basket crops per feed

export function canCompost(basket) {
  return basketCount(basket) >= COMPOST_COST;
}

// Turn three basket crops into one feed. Takes the most plentiful crop
// first, so the basket keeps its variety for the stall.
export function makeCompost(basket) {
  if (!canCompost(basket)) return false;
  let left = COMPOST_COST;
  const ids = Object.keys(basket).sort((a, b) => basket[b] - basket[a]);
  for (const id of ids) {
    while (left > 0 && basket[id] > 0) {
      basket[id] -= 1;
      left -= 1;
    }
    if (left === 0) break;
  }
  return true;
}

// Feed a plot from the gardener's compost stock. Returns what happened, for
// the ticker line.
export function feedBed(plot, state) {
  if (state.compost <= 0) return "No compost — press C at the bin to make some.";
  if (!plot.crop) return "Nothing planted here to feed.";
  if (plot.stage >= 3) return "Already ripe — feed a growing crop instead.";
  if (!feedPlot(plot)) return "That crop cannot be fed right now.";
  state.compost -= 1;
  return "Compost fed — the crop jumps a whole stage!";
}
