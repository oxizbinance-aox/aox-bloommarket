// input.js — keyboard and mouse. WASD / arrows walk, Space does the
// context action on the nearest plot, 1-6 pick a seed, B opens the market
// shop, C composts, N ends the day, R restarts, Enter starts. Clicking a
// plot walks Pip there and acts; clicking a seed in the HUD picks it.

export function makeInput() {
  return {
    keys: new Set(),
    pressed: new Set(), // keys pressed since the last frame (edge-triggered)
    mouse: { x: 0, y: 0, clicked: false, down: false },
  };
}

export function bindInput(input, canvas) {
  const scale = () => {
    const r = canvas.getBoundingClientRect();
    return { x: canvas.width / r.width, y: canvas.height / r.height };
  };
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
      e.preventDefault();
    }
    if (!e.repeat) input.pressed.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    input.keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
  });
  window.addEventListener("keyup", (e) => {
    input.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
  });
  canvas.addEventListener("mousemove", (e) => {
    const s = scale();
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) * s.x;
    input.mouse.y = (e.clientY - r.top) * s.y;
  });
  canvas.addEventListener("mousedown", (e) => {
    const s = scale();
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) * s.x;
    input.mouse.y = (e.clientY - r.top) * s.y;
    input.mouse.down = true;
    input.mouse.clicked = true;
  });
  window.addEventListener("mouseup", () => {
    input.mouse.down = false;
  });
}

// Movement vector from held keys: -1..1 on each axis.
export function moveVector(input) {
  const k = input.keys;
  let x = 0;
  let y = 0;
  if (k.has("a") || k.has("ArrowLeft")) x -= 1;
  if (k.has("d") || k.has("ArrowRight")) x += 1;
  if (k.has("w") || k.has("ArrowUp")) y -= 1;
  if (k.has("s") || k.has("ArrowDown")) y += 1;
  return { x, y };
}

export function wasPressed(input, ...names) {
  return names.some((n) => input.pressed.has(n));
}

export function endFrame(input) {
  input.pressed.clear();
  input.mouse.clicked = false;
}
