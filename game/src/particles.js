// particles.js — the small moving things that make an action feel answered
// at once: water droplets from the can, sparkles on a harvest, bees' dust,
// and floating "+12c" texts that rise and fade.

export function makeParticles() {
  return [];
}

export function burstWater(parts, x, y, n = 10) {
  for (let i = 0; i < n; i++) {
    parts.push({
      kind: "drop",
      x: x + (Math.random() - 0.5) * 14,
      y,
      vx: 30 + Math.random() * 60,
      vy: 90 + Math.random() * 90,
      life: 0.5 + Math.random() * 0.3,
      age: 0,
      size: 2.5 + Math.random() * 2.5,
    });
  }
}

export function burstSparkle(parts, x, y, n = 12, color = "#ffd23f") {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 90;
    parts.push({
      kind: "spark",
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 40,
      life: 0.6 + Math.random() * 0.4,
      age: 0,
      size: 2 + Math.random() * 3,
      color,
    });
  }
}

export function floatText(parts, x, y, text, color = "#fff3b0") {
  parts.push({ kind: "text", x, y, vy: -46, life: 1.4, age: 0, text, color });
}

export function burstPoof(parts, x, y) {
  for (let i = 0; i < 8; i++) {
    parts.push({
      kind: "poof",
      x: x + (Math.random() - 0.5) * 30,
      y: y + (Math.random() - 0.5) * 16,
      vx: (Math.random() - 0.5) * 30,
      vy: -20 - Math.random() * 30,
      life: 0.7,
      age: 0,
      size: 5 + Math.random() * 6,
    });
  }
}

export function stepParticles(parts, dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.age += dt;
    if (p.age >= p.life) {
      parts.splice(i, 1);
      continue;
    }
    p.x += (p.vx ?? 0) * dt;
    p.y += (p.vy ?? 0) * dt;
    if (p.kind === "drop") p.vy += 420 * dt;
    if (p.kind === "spark") p.vy += 160 * dt;
  }
}
