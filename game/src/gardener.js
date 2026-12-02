// gardener.js — Pip, the gardener: where they stand, where they walk, and
// the watering can in their hand. Pip is drawn big on purpose — the can is
// one of the things the game must show, so it is never a tiny sprite lost
// between the beds.

import { LAYOUT } from "./config.js";

export const GARDENER = {
  w: 54,
  h: 78,
  speed: 300, // px per second
};

export function makeGardener() {
  return {
    x: LAYOUT.garden.x + LAYOUT.garden.w / 2,
    y: LAYOUT.garden.y + LAYOUT.garden.h - 60,
    dir: 1, // 1 facing right, -1 facing left
    walking: false,
    bob: 0,
    watering: 0, // seconds left of the watering pose + droplets
    shooing: 0, // seconds left of the shoo wave
  };
}

// Walk toward a target point (keyboard or mouse), staying inside the garden
// and out of the beds' middle strip so Pip never hides behind a bed.
export function walkGardener(g, dx, dy, dt) {
  const len = Math.hypot(dx, dy);
  if (len < 0.01) {
    g.walking = false;
    return;
  }
  const nx = dx / len;
  const ny = dy / len;
  g.x += nx * GARDENER.speed * dt;
  g.y += ny * GARDENER.speed * dt;
  const m = 26;
  const area = LAYOUT.garden;
  g.x = Math.max(area.x + m, Math.min(area.x + area.w - m, g.x));
  g.y = Math.max(area.y + m, Math.min(area.y + area.h - m, g.y));
  if (Math.abs(nx) > 0.2) g.dir = nx > 0 ? 1 : -1;
  g.walking = true;
  g.bob += dt * 11;
}

export function gardenerCenter(g) {
  return { x: g.x, y: g.y - GARDENER.h / 2 };
}

// The plot Pip is standing closest to, for the Space key's context action.
export function nearestPlot(g, plotCenters, maxDist = 150) {
  let best = null;
  let bestD = maxDist;
  for (const pc of plotCenters) {
    const d = Math.hypot(pc.x - g.x, pc.y - (g.y - 20));
    if (d < bestD) {
      bestD = d;
      best = pc;
    }
  }
  return best;
}

// The can's spout tip, where water droplets come from while watering.
export function canTip(g) {
  const c = gardenerCenter(g);
  return { x: c.x + g.dir * 34, y: c.y + 16 };
}
