// main.js — Bloommarket's loop and rules: the day clock, the context action
// (plant / water / harvest / shoo), the shop, compost, and the end of day.
// Everything the HUD narrates lives here, so the screen never promises a
// system the code does not run.

import { VIEW, CROPS, cropById, START_COINS, START_SEEDS, DAY_SECONDS, CAN_MAX, TOTAL_DAYS, DAYS_PER_SEASON, rankFor } from "./config.js";
import { seasonOfDay, weatherOfDay, weatherTomorrow, stallPrice } from "./seasons.js";
import { buildBeds, plotRect, plotAt, beeReach } from "./soil.js";
import { plantPlot, waterPlot, harvestPlot, growOvernight, isRipe, isEmpty } from "./crops.js";
import { spawnPests, shooPest, makeBees } from "./pests.js";
import { freshOrders, fillOrders, sellBasket, basketCount } from "./economy.js";
import { makeCompost, canCompost, feedBed, COMPOST_COST } from "./compost.js";
import { makeGardener, walkGardener, nearestPlot, canTip, GARDENER } from "./gardener.js";
import { makeInput, bindInput, moveVector, wasPressed, endFrame } from "./input.js";
import { makeParticles, burstWater, burstSparkle, burstPoof, floatText, stepParticles } from "./particles.js";
import { makeAudio, sfx } from "./audio.js";
import { drawGame } from "./render.js";
import { applyShot } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

function loadBest() {
  try {
    return Number(localStorage.getItem("bloommarket-best") ?? 0) || 0;
  } catch {
    return 0;
  }
}

function saveBest(n) {
  try {
    localStorage.setItem("bloommarket-best", String(n));
  } catch {
    /* the game plays fine without saving */
  }
}

function newGame() {
  const S = {
    screen: "title",
    day: 1,
    coins: START_COINS,
    harvestTotal: 0,
    seeds: { ...START_SEEDS },
    basket: { radish: 0, lettuce: 0, strawberry: 0, tomato: 0, corn: 0, pumpkin: 0 },
    selectedSeed: 0,
    can: CAN_MAX,
    compost: 0,
    beds: buildBeds(),
    orders: [],
    weather: "sunny",
    weatherTomorrow: "rain",
    daylight: 1,
    gardener: makeGardener(),
    bees: makeBees(),
    parts: makeParticles(),
    audio: makeAudio(),
    ticker: "Welcome to Bloommarket! Press ENTER to start your first spring.",
    time: 0,
    nearest: null,
    moveTarget: null,
    dayStats: { harvested: 0, earned: 0, watered: 0, shooed: 0, notes: [] },
    seasonHarvest: [0, 0, 0, 0],
    bestHarvest: loadBest(),
    festivalRank: "Sprout",
    bestSeasonName: "Spring",
    shot: null,
  };
  return S;
}

const S = newGame();
const input = makeInput();
bindInput(input, canvas);

// ---- the morning: fresh weather, orders, pests, and rain's free water ----

function startDay() {
  S.weather = weatherOfDay(S.day);
  S.weatherTomorrow = weatherTomorrow(S.day);
  S.orders = freshOrders(S.day, Math.random);
  S.can = CAN_MAX;
  S.daylight = 1;
  S.dayStats = { harvested: 0, earned: 0, watered: 0, shooed: 0, notes: [] };
  if (S.weather === "rain") {
    for (const bed of S.beds) for (const plot of bed.plots) plot.water = 2;
    S.ticker = "Rain — every bed watered for free!";
  } else if (S.weather === "frost") {
    S.ticker = "Frost today — sprouts freeze unless the crop is hardy.";
  } else {
    S.ticker = `${S.weather === "sunny" ? "Sunny" : "Windy"} — ${S.weather === "sunny" ? "soil dries fast, water often" : "wind dries the soil out"}.`;
  }
  if (S.day > 1) {
    const placed = spawnPests(S.beds, S.day, Math.random);
    if (placed.length) {
      sfx.pest(S.audio);
      S.ticker = `Pests this morning: ${placed.map((p) => p.kind).join(", ")} — shoo them before tonight!`;
    }
  }
}

// ---- the night: growth, pests eating, frost, and the day's summary ----

function endDay() {
  const notes = [];
  for (let b = 0; b < S.beds.length; b++) {
    for (const plot of S.beds[b].plots) {
      const note = growOvernight(plot, {
        day: S.day,
        weather: S.weather,
        beesBoost: beeReach(b),
      });
      if (note) notes.push(note);
    }
  }
  S.dayStats.notes = notes;
  if (S.day >= TOTAL_DAYS) {
    S.festivalRank = rankFor(S.harvestTotal);
    let best = 0;
    let bestName = "Spring";
    S.seasonHarvest.forEach((v, i) => {
      if (v > best) {
        best = v;
        bestName = ["Spring", "Summer", "Autumn", "Winter"][i];
      }
    });
    S.bestSeasonName = bestName;
    if (S.harvestTotal > S.bestHarvest) {
      S.bestHarvest = S.harvestTotal;
      saveBest(S.bestHarvest);
    }
    S.screen = "festival";
    sfx.festival(S.audio);
    S.ticker = "The year is done — the garden gave its best!";
    return;
  }
  S.day += 1;
  S.screen = "dayend";
  sfx.dayEnd(S.audio);
}

function startPlaying() {
  S.screen = "play";
  startDay();
}

// ---- the context action: what Space (or a click) does on the nearest plot ----

function plotCenters() {
  const out = [];
  for (let b = 0; b < S.beds.length; b++) {
    for (let p = 0; p < 4; p++) {
      const r = plotRect(b, p);
      out.push({ bed: b, plot: p, rect: r, x: r.x + r.w / 2, y: r.y + r.h / 2 });
    }
  }
  return out;
}

function actOnPlot(bedIdx, plotIdx) {
  const plot = S.beds[bedIdx].plots[plotIdx];
  const r = plotRect(bedIdx, plotIdx);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;

  if (plot.pest) {
    const kind = shooPest(plot);
    S.dayStats.shooed += 1;
    burstPoof(S.parts, cx, cy - 20);
    sfx.shoo(S.audio);
    S.ticker = `Shooed the ${kind} away — the ${plot.crop ? cropById(plot.crop).name.toLowerCase() : "bed"} is safe.`;
    return;
  }
  if (isEmpty(plot)) {
    const crop = CROPS[S.selectedSeed];
    if ((S.seeds[crop.id] ?? 0) <= 0) {
      S.ticker = `No ${crop.name} seeds left — buy more at the stall (B).`;
      sfx.error(S.audio);
      return;
    }
    S.seeds[crop.id] -= 1;
    plantPlot(plot, crop.id);
    burstSparkle(S.parts, cx, cy, 8, "#bfe3a0");
    sfx.plant(S.audio);
    S.ticker = `Planted ${crop.name} — water it so it grows.`;
    return;
  }
  if (isRipe(plot)) {
    const id = harvestPlot(plot);
    S.basket[id] += 1;
    S.harvestTotal += 1;
    S.dayStats.harvested += 1;
    S.seasonHarvest[seasonOfDay(S.day)] += 1;
    burstSparkle(S.parts, cx, cy, 14);
    floatText(S.parts, cx, cy - 30, `+1 ${cropById(id).name}`);
    sfx.harvest(S.audio);
    S.ticker = `Picked a ${cropById(id).name} — sell it at the stall (B).`;
    return;
  }
  if (plot.water < 2) {
    if (S.can <= 0) {
      S.ticker = "The can is empty — it refills tomorrow morning (rain refills it too).";
      sfx.error(S.audio);
      return;
    }
    S.can -= 1;
    waterPlot(plot);
    S.dayStats.watered += 1;
    S.gardener.watering = 0.6;
    const tip = canTip(S.gardener);
    burstWater(S.parts, tip.x, tip.y + 6, 12);
    sfx.water(S.audio);
    S.ticker = "Watered — the soil will hold it till tomorrow.";
    return;
  }
  S.ticker = "Already soaked — come back tomorrow, it will have grown.";
}

// Feed a growing crop with compost (F key).
function feedNearest() {
  if (!S.nearest) {
    S.ticker = "Stand near a growing crop to feed it.";
    return;
  }
  const plot = S.beds[S.nearest.bed].plots[S.nearest.plot];
  S.ticker = feedBed(plot, S);
  if (S.ticker.startsWith("Compost fed")) {
    const r = S.nearest.rect;
    burstSparkle(S.parts, r.x + r.w / 2, r.y + r.h / 2, 12, "#ffd23f");
    sfx.plant(S.audio);
  }
}

// ---- the shop ----

function sellAll() {
  const { bonus, filledNames } = fillOrders(S.basket, S.orders);
  const { coins, count } = sellBasket(S.basket, S.day);
  const total = coins + bonus;
  S.coins += total;
  S.dayStats.earned += total;
  if (count > 0 || bonus > 0) {
    sfx.coin(S.audio);
    S.ticker = `Sold ${count} crops for ${coins}¢${bonus > 0 ? ` + ${bonus}¢ order bonus (${filledNames.join(", ")})` : ""}.`;
  } else {
    S.ticker = "Basket is empty — harvest ripe crops first!";
    sfx.error(S.audio);
  }
}

function buySeed(i) {
  const crop = CROPS[i];
  if (S.coins < crop.seedCost) {
    S.ticker = `Not enough coins for ${crop.name} seeds (${crop.seedCost}¢).`;
    sfx.error(S.audio);
    return;
  }
  S.coins -= crop.seedCost;
  S.seeds[crop.id] = (S.seeds[crop.id] ?? 0) + 1;
  sfx.coin(S.audio);
  S.ticker = `Bought a ${crop.name} seed for ${crop.seedCost}¢.`;
}

// ---- input per screen ----

function updatePlay(dt) {
  const mv = moveVector(input);
  if (mv.x !== 0 || mv.y !== 0) {
    walkGardener(S.gardener, mv.x, mv.y, dt);
    S.moveTarget = null;
  } else if (S.moveTarget) {
    const t = S.moveTarget;
    const dx = t.x - S.gardener.x;
    const dy = t.y - S.gardener.y;
    if (Math.hypot(dx, dy) < 46) {
      if (t.action) actOnPlot(t.bed, t.plot);
      S.moveTarget = null;
    } else {
      walkGardener(S.gardener, dx, dy, dt);
    }
  }

  // Nearest plot for the highlight ring + Space action.
  S.nearest = nearestPlot(S.gardener, plotCenters());
  if (S.nearest) S.nearest.rect = plotRect(S.nearest.bed, S.nearest.plot);

  if (wasPressed(input, " ")) {
    if (S.nearest) actOnPlot(S.nearest.bed, S.nearest.plot);
    else {
      S.ticker = "Walk up to a bed to plant, water, harvest or shoo.";
    }
  }
  for (let i = 0; i < 6; i++) {
    if (wasPressed(input, String(i + 1))) {
      S.selectedSeed = i;
      S.ticker = `Seed picked: ${CROPS[i].name} — ${CROPS[i].days} day${CROPS[i].days > 1 ? "s" : ""} to ripe, sells for ${CROPS[i].price}¢.`;
    }
  }
  if (wasPressed(input, "b", "B")) S.screen = "shop";
  if (wasPressed(input, "c", "C")) {
    if (canCompost(S.basket)) {
      makeCompost(S.basket);
      S.compost += 1;
      sfx.plant(S.audio);
      S.ticker = `Composted 3 crops into 1 feed (${S.compost} ready) — press F near a crop to feed it.`;
    } else {
      S.ticker = `Compost needs ${COMPOST_COST} basket crops — harvest first.`;
      sfx.error(S.audio);
    }
  }
  if (wasPressed(input, "f", "F")) feedNearest();
  if (wasPressed(input, "n", "N")) endDay();
  if (wasPressed(input, "r", "R")) restart();

  if (input.mouse.clicked) {
    const hit = plotAt(S.beds, input.mouse.x, input.mouse.y);
    if (hit) {
      S.moveTarget = { x: hit.rect.x + hit.rect.w / 2, y: hit.rect.y + hit.rect.h / 2, action: true, bed: hit.bed, plot: hit.plot };
    } else if (input.mouse.y < 84 && input.mouse.x > 1090) {
      // Clicking a seed icon in the HUD picks it.
      const i = Math.floor((input.mouse.x - 1092) / 34);
      if (i >= 0 && i < 6) {
        S.selectedSeed = i;
        S.ticker = `Seed picked: ${CROPS[i].name}.`;
      }
    } else {
      S.moveTarget = { x: input.mouse.x, y: input.mouse.y, action: false };
    }
  }

  // Daylight runs out on its own: the day ends cleanly by itself.
  S.daylight -= dt / DAY_SECONDS;
  if (S.daylight <= 0) endDay();
}

function updateShop() {
  if (wasPressed(input, "b", "B", "Escape")) S.screen = "play";
  if (wasPressed(input, "Enter")) sellAll();
  for (let i = 0; i < 6; i++) {
    if (wasPressed(input, String(i + 1))) buySeed(i);
  }
}

function restart() {
  const best = S.bestHarvest;
  const fresh = newGame();
  fresh.bestHarvest = best;
  Object.assign(S, fresh);
  S.screen = "title";
}

// ---- the loop ----

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  S.time += dt;
  if (S.gardener.watering > 0) S.gardener.watering -= dt;
  if (S.gardener.shooing > 0) S.gardener.shooing -= dt;

  if (S.screen === "title" && wasPressed(input, "Enter", " ")) startPlaying();
  else if (S.screen === "play") updatePlay(dt);
  else if (S.screen === "shop") updateShop();
  else if (S.screen === "dayend" && wasPressed(input, "Enter", "n", "N", " ")) {
    S.screen = "play";
    startDay();
  } else if (S.screen === "festival" && wasPressed(input, "r", "R")) restart();
  else if ((S.screen === "title" || S.screen === "festival") && wasPressed(input, "r", "R")) restart();

  stepParticles(S.parts, dt);
  drawGame(ctx, S);
  endFrame(input);
  requestAnimationFrame(frame);
}

// A staged screenshot (?shot=cover|pests|title|festival) renders its fixed
// state and holds it: no daylight countdown, no input needed.
const params = new URLSearchParams(location.search);
const shotName = params.get("shot");
if (shotName && applyShot(S, shotName)) {
  S.shot = shotName;
  S.daylight = 0.99;
  drawGame(ctx, S);
  // Keep repainting (bees, blinking prompts) without advancing the day.
  let lastShot = performance.now();
  (function shotFrame(now) {
    const dt = Math.min(0.05, (now - lastShot) / 1000);
    lastShot = now;
    S.time += dt;
    stepParticles(S.parts, dt);
    drawGame(ctx, S);
    requestAnimationFrame(shotFrame);
  })(lastShot);
} else {
  requestAnimationFrame(frame);
}
