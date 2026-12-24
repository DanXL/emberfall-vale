// Keyboard and mouse, gathered into one small state object the game polls.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const mouse = { x: 640, y: 360, down: false, clicked: false };
  const GAME_KEYS = new Set([
    "arrowup", "arrowdown", "arrowleft", "arrowright", " ",
  ]);
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (GAME_KEYS.has(k)) e.preventDefault();
    if (!keys.has(k)) pressed.add(k);
    keys.add(k);
  });
  window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  window.addEventListener("blur", () => keys.clear());
  canvas.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * canvas.width;
    mouse.y = ((e.clientY - r.top) / r.height) * canvas.height;
  });
  canvas.addEventListener("mousedown", () => { mouse.down = true; mouse.clicked = true; });
  window.addEventListener("mouseup", () => { mouse.down = false; });
  return {
    keys,
    mouse,
    down(...names) { return names.some((n) => keys.has(n)); },
    justPressed(...names) { return names.some((n) => pressed.has(n)); },
    endFrame() { pressed.clear(); mouse.clicked = false; },
  };
}
