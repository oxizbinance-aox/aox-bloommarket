// soil.js — the beds and the water in them. Six beds, four plots each,
// laid out in the garden area; moisture is per plot and carries between
// days, so watering today is still worth something tomorrow.

import { LAYOUT } from "./config.js";
import { emptyPlot } from "./crops.js";

export const BED_COUNT = LAYOUT.bedCols * LAYOUT.bedRows;

export function bedRect(index) {
  const g = LAYOUT.garden;
  const bw = (g.w - (LAYOUT.bedCols - 1) * LAYOUT.bedGapX) / LAYOUT.bedCols;
  const bh = (g.h - (LAYOUT.bedRows - 1) * LAYOUT.bedGapY) / LAYOUT.bedRows;
  const col = index % LAYOUT.bedCols;
  const row = Math.floor(index / LAYOUT.bedCols);
  return {
    x: g.x + col * (bw + LAYOUT.bedGapX),
    y: g.y + row * (bh + LAYOUT.bedGapY),
    w: bw,
    h: bh,
  };
}

// Plot rects inside a bed: 2 x 2, with a furrow gap between them.
export function plotRect(bedIndex, plotIndex) {
  const b = bedRect(bedIndex);
  const pad = 12;
  const gap = 10;
  const pw = (b.w - pad * 2 - gap) / 2;
  const ph = (b.h - pad * 2 - gap) / 2;
  const col = plotIndex % 2;
  const row = Math.floor(plotIndex / 2);
  return {
    x: b.x + pad + col * (pw + gap),
    y: b.y + pad + row * (ph + gap),
    w: pw,
    h: ph,
  };
}

export function buildBeds() {
  return Array.from({ length: BED_COUNT }, () => ({
    plots: [emptyPlot(), emptyPlot(), emptyPlot(), emptyPlot()],
  }));
}

// Soil colour follows moisture: dry is pale and dusty, moist is rich brown,
// soaked is dark and glossy. The gardener reads it at a glance.
export const soilColor = (water) =>
  water === 2 ? "#5d3018" : water === 1 ? "#7a4a2b" : "#9a6a42";

// A plot is bee-boosted when it holds a flowering crop (stage 2) and the
// hive's bees reach it: beds 0-2 are near the hive, the far row is not.
export const beeReach = (bedIndex) => bedIndex < 3;

// Which plot, if any, is under a point (mouse clicks act on plots).
export function plotAt(beds, px, py) {
  for (let b = 0; b < beds.length; b++) {
    for (let p = 0; p < 4; p++) {
      const r = plotRect(b, p);
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
        return { bed: b, plot: p, rect: r };
      }
    }
  }
  return null;
}
