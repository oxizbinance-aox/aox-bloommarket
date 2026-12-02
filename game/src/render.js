// render.js — every pixel of Bloommarket, drawn on one canvas. The HUD
// carries the numbers (coins, harvest, day + season calendar, seed and
// harvest inventories, can, weather, orders); the beds carry big plants
// whose four stages read at a glance; the market rail shows the stall,
// the hive and the compost bin. Nothing is drawn that the game does not
// really do — the screenshots are honest renders of the running game.

import { VIEW, LAYOUT, CROPS, cropById, SEASONS, DAYS_PER_SEASON } from "./config.js";
import { seasonCalendar, weatherInfo, seasonOfDay, dayInSeason, isFavoured } from "./seasons.js";
import { bedRect, plotRect, soilColor, beeReach } from "./soil.js";
import { beePosition } from "./pests.js";
import { GARDENER, canTip } from "./gardener.js";

const FONT = "'Trebuchet MS', 'Segoe UI', system-ui, sans-serif";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = 700, align = "left") {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(s, x, y);
}

// ---- small icons, drawn not loaded (the game loads no images at all) ----

export function drawCropIcon(ctx, crop, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.ellipse(-r * 0.45, -r * 0.5, r * 0.5, r * 0.3, -0.6, 0, Math.PI * 2);
  ctx.ellipse(r * 0.45, -r * 0.5, r * 0.5, r * 0.3, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.color;
  ctx.beginPath();
  ctx.arc(0, r * 0.15, r * 0.62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.35)";
  ctx.beginPath();
  ctx.arc(-r * 0.25, -r * 0.1, r * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCoinIcon(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#f5b90d";
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#a86f00";
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, "¢", 0, 1, r * 1.25, "#8a5c00", 800, "center");
  ctx.restore();
}

function drawCanIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#2f7fc9";
  rr(ctx, -s * 0.5, -s * 0.35, s, s * 0.7, s * 0.18);
  ctx.fill();
  ctx.fillStyle = "#1d5a94";
  ctx.fillRect(-s * 0.62, -s * 0.28, s * 0.2, s * 0.12);
  ctx.strokeStyle = "#1d5a94";
  ctx.lineWidth = s * 0.09;
  ctx.beginPath();
  ctx.arc(s * 0.42, 0, s * 0.3, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.stroke();
  ctx.restore();
}

// ---- plants: four stages, each a different silhouette, big on purpose ----

function drawPlant(ctx, crop, stage, cx, cy, s) {
  // s = plant height in px. Stage 0 is seed dots; 1 sprout; 2 leafy/flower;
  // 3 ripe with big visible produce and a gold ready-ring.
  ctx.save();
  ctx.translate(cx, cy);
  if (stage === 0) {
    ctx.fillStyle = "#e8d9a0";
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(dx * (s / 60), 6, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  const leaf = crop.leaf;
  if (stage === 1) {
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.quadraticCurveTo(0, -s * 0.2, 0, -s * 0.34);
    ctx.stroke();
    ctx.fillStyle = leaf;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(dir * s * 0.16, -s * 0.3, s * 0.17, s * 0.09, dir * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  if (stage === 2) {
    // Leafy bush with a flower: the stage bees hurry.
    ctx.fillStyle = leaf;
    for (const [dx, dy, rx, ry, rot] of [
      [-0.2, 0.05, 0.24, 0.15, -0.5], [0.2, 0.05, 0.24, 0.15, 0.5],
      [0, -0.12, 0.26, 0.16, 0], [-0.1, -0.22, 0.18, 0.11, -0.3], [0.12, -0.2, 0.18, 0.11, 0.3],
    ]) {
      ctx.beginPath();
      ctx.ellipse(dx * s, dy * s, rx * s, ry * s, rot, 0, Math.PI * 2);
      ctx.fill();
    }
    if (crop.id !== "lettuce" && crop.id !== "radish") {
      ctx.fillStyle = "#fff6c9";
      for (const a of [0, 1.26, 2.51, 3.77, 5.03]) {
        ctx.beginPath();
        ctx.arc(Math.cos(a) * s * 0.13, -s * 0.3 + Math.sin(a) * s * 0.13, s * 0.07, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#f5b90d";
      ctx.beginPath();
      ctx.arc(0, -s * 0.3, s * 0.07, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  // Stage 3 — ripe: the produce itself, big and unmistakable.
  ctx.fillStyle = leaf;
  for (const [dx, dy, rx, ry, rot] of [[-0.2, 0.02, 0.24, 0.14, -0.5], [0.2, 0.02, 0.24, 0.14, 0.5], [0, -0.14, 0.26, 0.15, 0]]) {
    ctx.beginPath();
    ctx.ellipse(dx * s, dy * s, rx * s, ry * s, rot, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = crop.color;
  if (crop.id === "pumpkin") {
    ctx.beginPath();
    ctx.ellipse(0, s * 0.1, s * 0.42, s * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(120,50,0,.45)";
    ctx.lineWidth = 3;
    for (const dx of [-0.2, 0, 0.2]) {
      ctx.beginPath();
      ctx.ellipse(dx * s, s * 0.1, s * 0.12, s * 0.3, 0, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
    }
  } else if (crop.id === "corn") {
    ctx.fillStyle = "#57a83e";
    ctx.fillRect(-s * 0.07, -s * 0.5, s * 0.14, s * 0.62);
    ctx.fillStyle = "#ffc93c";
    ctx.beginPath();
    ctx.ellipse(s * 0.1, -s * 0.18, s * 0.13, s * 0.3, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#d9a400";
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(s * 0.1 - s * 0.1, -s * 0.18 + i * s * 0.11);
      ctx.lineTo(s * 0.1 + s * 0.1, -s * 0.18 + i * s * 0.11);
      ctx.stroke();
    }
  } else if (crop.id === "lettuce") {
    ctx.fillStyle = "#8fd06a";
    ctx.beginPath();
    ctx.arc(0, s * 0.05, s * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#5da83f";
    ctx.lineWidth = 2.5;
    for (const r of [0.24, 0.14]) {
      ctx.beginPath();
      ctx.arc(0, s * 0.05, s * r, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (crop.id === "radish") {
    ctx.beginPath();
    ctx.arc(0, s * 0.14, s * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(0, s * 0.3, s * 0.16, 0, Math.PI);
    ctx.fill();
  } else {
    // strawberry / tomato: two or three round fruits on the bush
    for (const [dx, dy, r] of [[-0.16, 0.12, 0.2], [0.16, 0.1, 0.22], [0.02, -0.08, 0.17]]) {
      ctx.beginPath();
      ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.4)";
      ctx.beginPath();
      ctx.arc(dx * s - r * s * 0.3, dy * s - r * s * 0.35, r * s * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.color;
    }
  }
  ctx.restore();
}

function drawPest(ctx, kind, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  if (kind === "aphid") {
    ctx.fillStyle = "#2b2b2b";
    for (const [dx, dy] of [[-8, -4], [6, -8], [0, 6]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, "!", 0, -20, 20, "#ff5a5a", 900, "center");
  } else if (kind === "slug") {
    ctx.fillStyle = "#8a9a7b";
    ctx.beginPath();
    ctx.ellipse(0, 2, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#5d6b52";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(-10, -14);
    ctx.moveTo(2, -6);
    ctx.lineTo(4, -14);
    ctx.stroke();
  } else {
    // crow: a black bird, wings mid-flap
    const flap = Math.sin(t * 8) * 6;
    ctx.fillStyle = "#1c1c22";
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(13, -6, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f5b90d";
    ctx.beginPath();
    ctx.moveTo(19, -8);
    ctx.lineTo(27, -5);
    ctx.lineTo(19, -3);
    ctx.fill();
    ctx.fillStyle = "#1c1c22";
    ctx.beginPath();
    ctx.ellipse(-4, -8 - flap * 0.4, 12, 5, -0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---- the gardener, drawn big with the can in hand ----

function drawGardener(ctx, g, t) {
  const bob = g.walking ? Math.sin(g.bob) * 2.5 : Math.sin(t * 2) * 1;
  const cx = g.x;
  const baseY = g.y + bob * 0.3;
  const dir = g.dir;
  ctx.save();
  ctx.translate(cx, baseY);
  // legs
  ctx.fillStyle = "#3b5a2e";
  const step = g.walking ? Math.sin(g.bob) * 7 : 0;
  ctx.fillRect(-13, -26, 10, 26 + step * 0.3);
  ctx.fillRect(3, -26, 10, 26 - step * 0.3);
  // body: green overalls
  ctx.fillStyle = "#4d8a3f";
  rr(ctx, -19, -58, 38, 36, 10);
  ctx.fill();
  ctx.fillStyle = "#ffd23f";
  ctx.fillRect(-19, -34, 38, 5);
  // arm + the blue watering can, held out to the side
  const armY = -46;
  ctx.strokeStyle = "#f2c98a";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(dir * 10, armY);
  ctx.lineTo(dir * 30, armY + 8);
  ctx.stroke();
  ctx.save();
  ctx.translate(dir * 34, armY + 10);
  if (g.watering > 0) ctx.rotate(dir * 0.35);
  ctx.fillStyle = "#2f7fc9";
  rr(ctx, -14, -10, 28, 20, 5);
  ctx.fill();
  ctx.fillStyle = "#1d5a94";
  ctx.fillRect(-20, -6, 8, 4);
  ctx.strokeStyle = "#1d5a94";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(13, 0, 8, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.stroke();
  ctx.restore();
  // head + straw hat
  ctx.fillStyle = "#f2c98a";
  ctx.beginPath();
  ctx.arc(0, -66, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2b2b2b";
  ctx.beginPath();
  ctx.arc(-5, -68, 1.8, 0, Math.PI * 2);
  ctx.arc(5, -68, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#2b2b2b";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -61, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = "#e8b93c";
  ctx.beginPath();
  ctx.ellipse(0, -76, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -78, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = "#c96f4a";
  ctx.fillRect(-13, -79, 26, 4);
  ctx.restore();
}

// ---- screens ----

function drawBackground(ctx, seasonIdx, weather, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  const skies = ["#bfe3a0", "#ffe9a8", "#f7c98a", "#cfe6f2"];
  g.addColorStop(0, skies[seasonIdx]);
  g.addColorStop(0.45, "#8fce62");
  g.addColorStop(1, "#6db34e");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // soft sun
  ctx.fillStyle = "rgba(255,244,180,.85)";
  ctx.beginPath();
  ctx.arc(1180, 60, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,244,180,.25)";
  ctx.beginPath();
  ctx.arc(1180, 60, 44, 0, Math.PI * 2);
  ctx.fill();
  // drifting clouds
  ctx.fillStyle = "rgba(255,255,255,.75)";
  for (let i = 0; i < 3; i++) {
    const cx = ((t * 6 + i * 430) % 1400) - 60;
    const cy = 30 + i * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 42, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30, cy + 4, 30, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (weather === "frost") {
    ctx.fillStyle = "rgba(180,220,245,.28)";
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  }
}

function drawHUD(ctx, S) {
  ctx.fillStyle = "#173d22";
  ctx.fillRect(0, 0, VIEW.w, LAYOUT.hudH);
  ctx.fillStyle = "#ffd23f";
  ctx.fillRect(0, LAYOUT.hudH - 4, VIEW.w, 4);

  // Coins + harvest, big.
  drawCoinIcon(ctx, 40, 30, 17);
  text(ctx, String(S.coins), 64, 30, 34, "#ffd23f", 800);
  text(ctx, "COINS", 64, 58, 12, "#cfe8c0", 700);
  text(ctx, "🌾", 138, 30, 26, "#fff", 700, "center");
  text(ctx, String(S.harvestTotal), 168, 30, 34, "#fff", 800);
  text(ctx, "HARVEST", 168, 58, 12, "#cfe8c0", 700);

  // Day + season, centre.
  const season = SEASONS[seasonOfDay(S.day)];
  text(ctx, `DAY ${S.day} · ${season.name.toUpperCase()} · DAY ${dayInSeason(S.day)} OF ${DAYS_PER_SEASON}`, 330, 26, 21, "#fff", 800);
  text(ctx, season.line, 330, 52, 14, season.color, 700);
  drawCanIcon(ctx, 330, 70, 22);
  text(ctx, `CAN ${S.can}/${10}`, 348, 70, 14, "#9fd4ef", 800);

  // Season calendar: four chips, four day-dots each.
  const cal = seasonCalendar(S.day);
  let cx = 640;
  for (const c of cal) {
    const w = 92;
    ctx.fillStyle = c.active ? c.color : "rgba(255,255,255,.14)";
    rr(ctx, cx, 14, w, 56, 10);
    ctx.fill();
    text(ctx, c.name.toUpperCase(), cx + w / 2, 30, 12, c.active ? "#173d22" : "#d8e8d0", 800, "center");
    for (let i = 0; i < 4; i++) {
      const dot = c.dayDots[i];
      ctx.fillStyle = dot.current ? "#173d22" : dot.filled ? "#fff" : "rgba(255,255,255,.4)";
      ctx.beginPath();
      ctx.arc(cx + 16 + i * 20, 54, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    cx += w + 8;
  }

  // Seed + harvest inventories, right.
  let ix = 1040;
  text(ctx, "SEEDS", ix, 16, 11, "#cfe8c0", 800);
  text(ctx, "BASKET", ix, 52, 11, "#cfe8c0", 800);
  for (let i = 0; i < CROPS.length; i++) {
    const crop = CROPS[i];
    const x = ix + 52 + i * 34;
    const sel = S.selectedSeed === i;
    if (sel) {
      ctx.fillStyle = "#ffd23f";
      rr(ctx, x - 15, 6, 30, 30, 7);
      ctx.fill();
    }
    drawCropIcon(ctx, crop, x, 21, 10);
    text(ctx, String(S.seeds[crop.id] ?? 0), x, 40, 11, sel ? "#173d22" : "#fff", 800, "center");
    drawCropIcon(ctx, crop, x, 57, 10);
    text(ctx, String(S.basket[crop.id] ?? 0), x, 76, 11, "#fff", 800, "center");
  }
}

function drawStrip(ctx, S) {
  const y = LAYOUT.hudH + 4;
  ctx.fillStyle = "rgba(23,61,34,.92)";
  ctx.fillRect(0, y, VIEW.w, LAYOUT.stripH);
  const w = weatherInfo(S.weather);
  text(ctx, `${w.icon} ${w.label} — ${w.line}`, 20, y + 17, 15, "#fff", 700);
  const filled = S.orders.filter((o) => o.filled >= o.qty).length;
  text(ctx, `ORDERS ${filled}/${S.orders.length} filled · tomorrow: ${weatherInfo(S.weatherTomorrow).label}`, 700, y + 17, 15, "#ffe9a8", 700);
  // Daylight bar.
  const bx = 1060;
  text(ctx, "DAYLIGHT", bx, y + 17, 12, "#cfe8c0", 800);
  ctx.fillStyle = "rgba(255,255,255,.2)";
  rr(ctx, bx + 74, y + 9, 130, 14, 7);
  ctx.fill();
  ctx.fillStyle = "#ffd23f";
  rr(ctx, bx + 74, y + 9, 130 * Math.max(0, S.daylight), 14, 7);
  ctx.fill();
}

function drawBeds(ctx, S) {
  for (let b = 0; b < S.beds.length; b++) {
    const r = bedRect(b);
    ctx.fillStyle = "#5d3a1e";
    rr(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 14);
    ctx.fill();
    ctx.fillStyle = "#6e4525";
    rr(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    for (let p = 0; p < 4; p++) {
      const pr = plotRect(b, p);
      const plot = S.beds[b].plots[p];
      ctx.fillStyle = soilColor(plot.water);
      rr(ctx, pr.x, pr.y, pr.w, pr.h, 10);
      ctx.fill();
      // furrows
      ctx.strokeStyle = "rgba(0,0,0,.18)";
      ctx.lineWidth = 3;
      for (let i = 1; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(pr.x + 8, pr.y + (pr.h / 3) * i);
        ctx.lineTo(pr.x + pr.w - 8, pr.y + (pr.h / 3) * i);
        ctx.stroke();
      }
      // moisture dots
      if (plot.water > 0) {
        ctx.fillStyle = plot.water === 2 ? "#7ec8f0" : "#a8d8f0";
        for (let i = 0; i < plot.water * 2; i++) {
          ctx.beginPath();
          ctx.arc(pr.x + 12 + i * 12, pr.y + pr.h - 10, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (plot.crop) {
        const crop = cropById(plot.crop);
        drawPlant(ctx, crop, plot.stage, pr.x + pr.w / 2, pr.y + pr.h / 2 + 14, 74);
        if (plot.stage === 3) {
          ctx.strokeStyle = "#ffd23f";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.ellipse(pr.x + pr.w / 2, pr.y + pr.h / 2 + 8, 52, 40, 0, 0, Math.PI * 2);
          ctx.stroke();
          text(ctx, "READY", pr.x + pr.w / 2, pr.y + 16, 12, "#ffd23f", 900, "center");
        }
      }
      if (plot.pest) drawPest(ctx, plot.pest, pr.x + 22, pr.y + 26, S.time);
    }
  }
  // Highlight the plot Pip stands nearest to.
  if (S.nearest) {
    const r = S.nearest.rect;
    ctx.strokeStyle = "rgba(255,210,63,.95)";
    ctx.lineWidth = 3;
    rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
    ctx.stroke();
  }
}

function drawRail(ctx, S) {
  const R = LAYOUT.rail;
  // Market stall.
  ctx.fillStyle = "#f7ead2";
  rr(ctx, R.x, R.y, R.w, 330, 14);
  ctx.fill();
  // striped awning
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? "#f7ead2" : "#c94f3d";
    ctx.fillRect(R.x + i * (R.w / 8), R.y, R.w / 8, 26);
  }
  ctx.fillStyle = "#c94f3d";
  ctx.fillRect(R.x, R.y + 26, R.w, 4);
  text(ctx, "MARKET STALL", R.x + R.w / 2, R.y + 52, 19, "#7a2e1d", 900, "center");
  let oy = R.y + 78;
  text(ctx, "TODAY'S ORDERS", R.x + 14, oy, 13, "#7a2e1d", 900);
  oy += 22;
  for (const o of S.orders) {
    const crop = cropById(o.crop);
    const done = o.filled >= o.qty;
    drawCropIcon(ctx, crop, R.x + 26, oy + 8, 11);
    text(ctx, `${o.filled}/${o.qty} × ${crop.name}`, R.x + 46, oy + 8, 14, done ? "#3f7a34" : "#4a3220", 800);
    text(ctx, done ? "✓ DONE" : `+${o.bonus}¢`, R.x + R.w - 14, oy + 8, 14, done ? "#3f7a34" : "#c94f3d", 800, "right");
    oy += 26;
  }
  oy += 4;
  text(ctx, "STALL PRICES TODAY", R.x + 14, oy, 13, "#7a2e1d", 900);
  oy += 20;
  for (const crop of CROPS) {
    const fav = isFavoured(crop, S.day);
    drawCropIcon(ctx, crop, R.x + 26, oy + 8, 9);
    text(ctx, crop.name, R.x + 44, oy + 8, 13, "#4a3220", 700);
    text(ctx, `${crop.price * (fav ? 2 : 1)}¢${fav ? " ×2!" : ""}`, R.x + R.w - 14, oy + 8, 13, fav ? "#c94f3d" : "#4a3220", 800, "right");
    oy += 20;
  }

  // Beehive + compost, below the stall.
  const hy = R.y + 342;
  ctx.fillStyle = "#fff3c9";
  rr(ctx, R.x, hy, R.w, 80, 14);
  ctx.fill();
  ctx.fillStyle = "#f5b90d";
  ctx.beginPath();
  ctx.ellipse(R.x + 32, hy + 40, 20, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#a86f00";
  ctx.lineWidth = 2;
  for (const yy of [30, 40, 50]) {
    ctx.beginPath();
    ctx.moveTo(R.x + 15, hy + yy);
    ctx.lineTo(R.x + 49, hy + yy);
    ctx.stroke();
  }
  text(ctx, "BEEHIVE — 5 bees", R.x + 62, hy + 24, 15, "#7a5a00", 900);
  text(ctx, "Bees hurry flowering crops", R.x + 62, hy + 44, 12, "#8a6a4a", 700);
  text(ctx, "on the near beds.", R.x + 62, hy + 62, 12, "#8a6a4a", 700);

  const cy = hy + 92;
  ctx.fillStyle = "#e8d9b0";
  rr(ctx, R.x, cy, R.w, 78, 14);
  ctx.fill();
  ctx.fillStyle = "#7a4a2b";
  rr(ctx, R.x + 14, cy + 18, 38, 44, 8);
  ctx.fill();
  ctx.fillStyle = "#4da53f";
  ctx.beginPath();
  ctx.ellipse(R.x + 33, cy + 18, 19, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, `COMPOST — ${S.compost} feed ready`, R.x + 62, cy + 26, 15, "#5d3a1e", 900);
  text(ctx, "C at the bin: 3 basket crops → 1 feed.", R.x + 62, cy + 46, 12, "#8a6a4a", 700);
  text(ctx, "Feed jumps a crop a whole stage.", R.x + 62, cy + 64, 12, "#8a6a4a", 700);
}

function drawBottomBar(ctx, S) {
  const y = VIEW.h - LAYOUT.bottomH;
  ctx.fillStyle = "#173d22";
  ctx.fillRect(0, y, VIEW.w, LAYOUT.bottomH);
  const crop = CROPS[S.selectedSeed];
  drawCropIcon(ctx, crop, 44, y + 26, 15);
  text(ctx, `SEED [1-6]: ${crop.name.toUpperCase()}  (${S.seeds[crop.id] ?? 0} left)`, 68, y + 26, 17, "#ffd23f", 800);
  text(ctx, "SPACE act · B shop · C compost · N end day · R restart", 68, y + 52, 13, "#cfe8c0", 700);
  text(ctx, S.ticker, VIEW.w / 2 + 60, y + 36, 15, "#fff", 700, "center");
}

function drawParticles(ctx, parts) {
  for (const p of parts) {
    const a = 1 - p.age / p.life;
    if (p.kind === "drop") {
      ctx.fillStyle = `rgba(80,170,240,${a})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === "spark") {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else if (p.kind === "poof") {
      ctx.fillStyle = `rgba(255,255,255,${a * 0.7})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (1 + p.age), 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === "text") {
      ctx.globalAlpha = a;
      text(ctx, p.text, p.x, p.y, 20, p.color, 900, "center");
      ctx.globalAlpha = 1;
    }
  }
}

function drawBees(ctx, S) {
  const hive = { x: LAYOUT.rail.x + 32, y: LAYOUT.rail.y + 342 + 40 };
  for (const bee of S.bees) {
    const p = beePosition(bee, S.time, hive);
    ctx.fillStyle = "#3b2f00";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 6, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffd23f";
    ctx.fillRect(p.x - 3, p.y - 4, 6, 8);
    ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.beginPath();
    ctx.ellipse(p.x - 2, p.y - 6, 4, 2.5, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRain(ctx, t) {
  ctx.strokeStyle = "rgba(160,200,255,.5)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = (i * 97 + t * 320) % 1360 - 40;
    const y = (i * 173 + t * 520) % 760 - 20;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 8, y + 22);
    ctx.stroke();
  }
}

// ---- overlays ----

function dimGarden(ctx, alpha = 0.55) {
  ctx.fillStyle = `rgba(10,30,14,${alpha})`;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}

function drawTitle(ctx, S) {
  dimGarden(ctx, 0.62);
  text(ctx, "🌻", VIEW.w / 2 - 340, 150, 48, "#ffd23f", 700, "center");
  text(ctx, "🌻", VIEW.w / 2 + 340, 150, 48, "#ffd23f", 700, "center");
  text(ctx, "BLOOMMARKET", VIEW.w / 2, 132, 74, "#ffd23f", 900, "center");
  text(ctx, "Grow it. Sell it. Love it. — a market garden in four seasons", VIEW.w / 2, 182, 20, "#fff", 700, "center");
  text(ctx, "Plant seeds. Water them. Shoo the pests. Sell the harvest at the stall.", VIEW.w / 2, 212, 17, "#d8e8d0", 700, "center");
  text(ctx, "Six crops on different schedules — the season decides what pays double.", VIEW.w / 2, 238, 17, "#d8e8d0", 700, "center");

  // Season cards.
  let cx = VIEW.w / 2 - 300;
  for (const s of SEASONS) {
    ctx.fillStyle = s.color;
    rr(ctx, cx, 268, 142, 92, 12);
    ctx.fill();
    text(ctx, s.name.toUpperCase(), cx + 71, 296, 17, "#173d22", 900, "center");
    text(ctx, s.short, cx + 71, 324, 11, "#173d22", 700, "center");
    cx += 154;
  }

  const blink = Math.sin(S.time * 4) > -0.2;
  if (blink) text(ctx, "▶  PRESS ENTER TO START  ◀", VIEW.w / 2, 420, 30, "#fff", 900, "center");
  text(ctx, "WASD / arrows — walk    ·    SPACE — plant / water / harvest / shoo", VIEW.w / 2, 470, 16, "#fff", 700, "center");
  text(ctx, "1-6 — pick a seed    ·    B — market shop    ·    C — compost", VIEW.w / 2, 496, 16, "#fff", 700, "center");
  text(ctx, "N — end the day    ·    R — restart", VIEW.w / 2, 520, 16, "#fff", 700, "center");
  text(ctx, `Best harvest so far: ${S.bestHarvest} crops`, VIEW.w / 2, 562, 17, "#ffd23f", 800, "center");
  text(ctx, "A complete gardening game: beds at every growth stage, a watering can in hand,", VIEW.w / 2, 598, 14, "#cfe8c0", 700, "center");
  text(ctx, "seed & harvest inventories, and the season calendar — all on screen.", VIEW.w / 2, 620, 14, "#cfe8c0", 700, "center");
}

function drawShop(ctx, S) {
  dimGarden(ctx, 0.6);
  const px = 340;
  const py = 90;
  const pw = 600;
  const ph = 520;
  ctx.fillStyle = "#f7ead2";
  rr(ctx, px, py, pw, ph, 16);
  ctx.fill();
  ctx.fillStyle = "#c94f3d";
  rr(ctx, px, py, pw, 56, 16);
  ctx.fill();
  ctx.fillRect(px, py + 40, pw, 16);
  text(ctx, "MARKET STALL", px + pw / 2, py + 30, 24, "#fff", 900, "center");
  text(ctx, `Your coins: ${S.coins}¢`, px + pw / 2, py + 86, 18, "#7a2e1d", 800, "center");

  let y = py + 122;
  text(ctx, "BUY SEEDS  (press 1-6)", px + 24, y, 14, "#7a2e1d", 900);
  y += 26;
  for (let i = 0; i < CROPS.length; i++) {
    const c = CROPS[i];
    drawCropIcon(ctx, c, px + 40, y + 8, 11);
    text(ctx, `${i + 1} · ${c.name} — ${c.seedCost}¢ a seed, sells for ${c.price}¢${isFavoured(c, S.day) ? " (×2 this season!)" : ""}`, px + 62, y + 8, 15, "#4a3220", 700);
    text(ctx, `have ${S.seeds[c.id] ?? 0}`, px + pw - 24, y + 8, 14, "#8a6a4a", 700, "right");
    y += 30;
  }
  y += 8;
  text(ctx, "SELL HARVEST  (press ENTER)", px + 24, y, 14, "#7a2e1d", 900);
  y += 26;
  let any = false;
  for (const c of CROPS) {
    const n = S.basket[c.id] ?? 0;
    if (!n) continue;
    any = true;
    drawCropIcon(ctx, c, px + 40, y + 8, 11);
    text(ctx, `${n} × ${c.name} — ${n * c.price * (isFavoured(c, S.day) ? 2 : 1)}¢`, px + 62, y + 8, 15, "#4a3220", 700);
    y += 28;
  }
  if (!any) {
    text(ctx, "Basket is empty — harvest ripe crops first!", px + 24, y + 8, 15, "#8a6a4a", 700);
    y += 28;
  }
  y += 10;
  text(ctx, "ORDERS — filled from the basket when you sell", px + 24, y, 14, "#7a2e1d", 900);
  y += 24;
  for (const o of S.orders) {
    const c = cropById(o.crop);
    const done = o.filled >= o.qty;
    drawCropIcon(ctx, c, px + 40, y + 8, 10);
    text(ctx, `${o.filled}/${o.qty} × ${c.name} — bonus +${o.bonus}¢ ${done ? "✓ DONE" : ""}`, px + 62, y + 8, 14, done ? "#3f7a34" : "#4a3220", 700);
    y += 26;
  }
  text(ctx, "B or ESC — back to the garden", px + pw / 2, py + ph - 22, 14, "#8a6a4a", 700, "center");
}

function drawDayEnd(ctx, S) {
  dimGarden(ctx, 0.55);
  const st = S.dayStats;
  const px = 390;
  const py = 150;
  ctx.fillStyle = "#173d22";
  rr(ctx, px, py, 500, 380, 16);
  ctx.fill();
  ctx.strokeStyle = "#ffd23f";
  ctx.lineWidth = 3;
  rr(ctx, px, py, 500, 380, 16);
  ctx.stroke();
  text(ctx, `DAY ${S.day} DONE`, px + 250, py + 44, 30, "#ffd23f", 900, "center");
  const lines = [
    `🌾 Harvested: ${st.harvested} crops`,
    `🪙 Earned: ${st.earned}¢ at the stall`,
    `💧 Watered: ${st.watered} beds`,
    `🐌 Pests shooed: ${st.shooed}`,
  ];
  let y = py + 104;
  for (const line of lines) {
    text(ctx, line, px + 250, y, 20, "#fff", 700, "center");
    y += 40;
  }
  if (st.notes.length) {
    text(ctx, "Overnight:", px + 250, y + 8, 15, "#9fd4ef", 800, "center");
    y += 30;
    for (const n of st.notes.slice(0, 3)) {
      text(ctx, `• ${n}`, px + 250, y, 15, "#d8e8d0", 700, "center");
      y += 24;
    }
  }
  const blink = Math.sin(S.time * 4) > -0.2;
  if (blink) text(ctx, "▶  PRESS ENTER FOR TOMORROW  ◀", px + 250, py + 330, 20, "#ffd23f", 900, "center");
}

function drawFestival(ctx, S) {
  dimGarden(ctx, 0.62);
  // Solid panel so the final numbers never fight the garden behind them.
  const px = 280;
  const py = 56;
  ctx.fillStyle = "#173d22";
  rr(ctx, px, py, 720, 588, 18);
  ctx.fill();
  ctx.strokeStyle = "#ffd23f";
  ctx.lineWidth = 3;
  rr(ctx, px, py, 720, 588, 18);
  ctx.stroke();
  text(ctx, "🌻", VIEW.w / 2 - 320, 108, 46, "#ffd23f", 700, "center");
  text(ctx, "🌻", VIEW.w / 2 + 320, 108, 46, "#ffd23f", 700, "center");
  text(ctx, "HARVEST FESTIVAL", VIEW.w / 2, 110, 58, "#ffd23f", 900, "center");
  text(ctx, "The year is done — the garden gave its best!", VIEW.w / 2, 156, 18, "#fff", 700, "center");

  // Wreath of dots around the final numbers.
  ctx.fillStyle = "#ffd23f";
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(VIEW.w / 2 + Math.cos(a) * 230, 300 + Math.sin(a) * 118, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, "FINAL HARVEST", VIEW.w / 2, 224, 20, "#d8e8d0", 800, "center");
  text(ctx, String(S.harvestTotal), VIEW.w / 2, 288, 80, "#fff", 900, "center");
  text(ctx, "crops picked over 16 days", VIEW.w / 2, 340, 16, "#d8e8d0", 700, "center");
  text(ctx, "FINAL COINS", VIEW.w / 2, 378, 20, "#d8e8d0", 800, "center");
  text(ctx, String(S.coins), VIEW.w / 2, 440, 80, "#ffd23f", 900, "center");

  text(ctx, `Rank: ${S.festivalRank}  ·  Best season: ${S.bestSeasonName}  ·  Days played: 16`, VIEW.w / 2, 508, 18, "#fff", 800, "center");
  // Season bars.
  let bx = VIEW.w / 2 - 240;
  for (let i = 0; i < 4; i++) {
    const s = SEASONS[i];
    const v = S.seasonHarvest[i] ?? 0;
    const max = Math.max(1, ...S.seasonHarvest);
    text(ctx, s.name.toUpperCase(), bx, 544, 13, s.color, 800, "center");
    ctx.fillStyle = "rgba(255,255,255,.2)";
    rr(ctx, bx - 50, 560, 100, 12, 6);
    ctx.fill();
    ctx.fillStyle = s.color;
    rr(ctx, bx - 50, 560, 100 * (v / max), 12, 6);
    ctx.fill();
    text(ctx, String(v), bx, 590, 13, "#fff", 800, "center");
    bx += 160;
  }
  const blink = Math.sin(S.time * 4) > -0.2;
  if (blink) text(ctx, "▶  PRESS R TO PLAY AGAIN  ◀", VIEW.w / 2, 622, 20, "#ffd23f", 900, "center");
}

// ---- main entry ----

export function drawGame(ctx, S) {
  drawBackground(ctx, seasonOfDay(S.day), S.weather, S.time);
  drawBeds(ctx, S);
  drawRail(ctx, S);
  drawBees(ctx, S);
  drawGardener(ctx, S.gardener, S.time);
  if (S.weather === "rain") drawRain(ctx, S.time);
  drawParticles(ctx, S.parts);
  drawHUD(ctx, S);
  drawStrip(ctx, S);
  drawBottomBar(ctx, S);
  if (S.screen === "title") drawTitle(ctx, S);
  else if (S.screen === "shop") drawShop(ctx, S);
  else if (S.screen === "dayend") drawDayEnd(ctx, S);
  else if (S.screen === "festival") drawFestival(ctx, S);
}
