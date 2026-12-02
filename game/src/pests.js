// pests.js — the trouble in the garden: aphids on leafy crops, slugs on
// ripe ones, and a crow that steals a ripe crop outright. Pests arrive in
// the morning, sit on a crop all day where the gardener can see them, and
// eat a stage overnight if nobody shoos them. Bees are the friendly side:
// they live in the hive, drift over the near beds, and hurry flowering crops.

import { isRipe } from "./crops.js";

export const PEST_KINDS = {
  aphid: { icon: "🦟", name: "aphid", eats: "leafy crops" },
  slug: { icon: "🐌", name: "slug", eats: "ripe crops" },
  crow: { icon: "🐦‍⬛", name: "crow", eats: "a whole ripe crop" },
};

// How many pests a morning brings grows as the year goes on.
export function pestsForDay(day) {
  return day < 5 ? 1 : day < 9 ? 2 : day < 13 ? 3 : 4;
}

// Pick plots for the morning's pests: aphids prefer leafy (stage 2), slugs
// and crows prefer ripe (stage 3), and a plot already troubled is skipped.
export function spawnPests(beds, day, rng) {
  const count = pestsForDay(day);
  const placed = [];
  for (let i = 0; i < count; i++) {
    const candidates = [];
    beds.forEach((bed, b) => {
      bed.plots.forEach((plot, p) => {
        if (!plot.crop || plot.pest) return;
        const ripe = isRipe(plot);
        candidates.push({ b, p, ripe, leafy: plot.stage === 2 });
      });
    });
    if (!candidates.length) break;
    const pick = candidates[Math.floor(rng() * candidates.length)];
    const plot = beds[pick.b].plots[pick.p];
    const kind = pick.ripe
      ? rng() < 0.5 ? "slug" : "crow"
      : pick.leafy
        ? "aphid"
        : "aphid";
    plot.pest = kind;
    placed.push({ bed: pick.b, plot: pick.p, kind });
  }
  return placed;
}

// Shooing clears the pest before it can eat. A crow that is shooed too late
// has already flown off with the crop — that is decided overnight, not here.
export function shooPest(plot) {
  if (!plot.pest) return null;
  const kind = plot.pest;
  plot.pest = null;
  return kind;
}

// Bees: five of them, each with its own lazy loop over the near beds. They
// are drawn by render.js; this only says where each bee is right now.
export function makeBees() {
  return Array.from({ length: 5 }, (_, i) => ({
    angle: (i / 5) * Math.PI * 2,
    radius: 26 + (i % 3) * 12,
    speed: 0.5 + (i % 3) * 0.22,
    bob: i * 1.3,
  }));
}

export function beePosition(bee, time, hive) {
  return {
    x: hive.x + Math.cos(bee.angle + time * bee.speed) * bee.radius,
    y: hive.y + Math.sin(bee.angle * 1.4 + time * bee.speed) * bee.radius * 0.55
      + Math.sin(time * 2 + bee.bob) * 5,
  };
}
