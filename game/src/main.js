// Emberfall Vale — game state, movement, driving, quests and rendering.
// One valley, six districts, a road graph between them, and a story that
// makes you cross all of it: on foot when you want the detail, by dune-cart
// when you want the distance.
import { buildWorld, colliders, isWater, LANDMARKS, WORLD_W, WORLD_H } from "./world.js";
import { paintTerrain, paintMinimap } from "./terrain.js";
import {
  drawTree, drawRock, drawHouse, drawMarketStalls, drawLighthouse, drawWindmill,
  drawObservatory, drawKeep, drawCrystalHollow, drawBoat, drawTraveler,
  drawVillager, drawCart, drawShard, drawCoin, drawBeacon,
} from "./sprites.js";
import { NPCS, SHARDS, BEACONS, CHAPTERS } from "./quests.js";
import {
  VIEW_W, VIEW_H, drawQuestPanel, drawCounters, drawCompass, drawMinimap,
  drawRouteInWorld, drawFullMap, drawDialogue, drawToast, drawPrompt,
  drawControls, drawTitle,
} from "./hud.js";
import { createInput } from "./input.js";
import { wakeAudio, sfx } from "./audio.js";
import { clamp, dist, makeRng } from "./rng.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const input = createInput(canvas);
const world = buildWorld();
const solids = colliders(world);
const terrain = paintTerrain();
const minimapImg = paintMinimap(terrain, 1260, 910);

const state = {
  started: false,
  chapter: 0,
  coins: 0,
  stamina: 1,
  inCart: false,
  mapOpen: false,
  dialogue: null,
  toast: null,
  dayT: 0.32, // 0 dawn · 0.35 midday · 0.72 golden · 0.9 dusk
  player: { x: 1360, y: 1330, face: 1, heading: -0.6, moving: false, sprinting: false },
  cart: { x: 1510, y: 1345, angle: -0.5, speed: 0, wheelSpin: 0 },
  npcs: NPCS.map((n) => ({ ...n, face: 1, moving: false, tx: n.x, ty: n.y, wait: Math.random() * 3 })),
  shards: SHARDS.map((s) => ({ ...s, taken: false })),
  beacons: BEACONS.map((b) => ({ ...b })),
  particles: [],
  cam: { x: 720, y: 920 },
};
const rng = makeRng(4242);
const clouds = Array.from({ length: 9 }, () => ({
  x: rng() * WORLD_W, y: rng() * WORLD_H, r: 180 + rng() * 260, v: 7 + rng() * 9,
}));
const birds = Array.from({ length: 3 }, (_, i) => ({
  x: rng() * WORLD_W, y: 300 + i * 700 + rng() * 300, v: 46 + rng() * 26, phase: rng() * 9,
}));

function toast(text, seconds = 3.4) {
  state.toast = { text, until: perfNow() + seconds };
}
function perfNow() {
  return performance.now() / 1000;
}
function say(name, text) {
  state.dialogue = { name, text };
  sfx.talk();
}
function burst(x, y, color, n = 26, speed = 130) {
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2;
    const v = speed * (0.3 + rng() * 0.9);
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      life: 0.9 + rng() * 0.8, age: 0, color, r: 2.4 + rng() * 3.4,
    });
  }
}

function blocked(x, y, radius) {
  if (x < 36 || y < 36 || x > WORLD_W - 36 || y > WORLD_H - 36) return true;
  if (isWater(x, y)) return true;
  for (const s of solids) {
    if (dist(x, y, s.x, s.y) < s.r * 0.72 + radius) return true;
  }
  return false;
}

function moveActor(actor, dx, dy, radius) {
  if (!blocked(actor.x + dx, actor.y, radius)) actor.x += dx;
  if (!blocked(actor.x, actor.y + dy, radius)) actor.y += dy;
}

function updatePlayer(dt, time) {
  const p = state.player;
  if (state.inCart) return updateCart(dt);
  let mx = 0, my = 0;
  if (input.down("a", "arrowleft")) mx -= 1;
  if (input.down("d", "arrowright")) mx += 1;
  if (input.down("w", "arrowup")) my -= 1;
  if (input.down("s", "arrowdown")) my += 1;
  const len = Math.hypot(mx, my);
  p.moving = len > 0;
  const wantSprint = input.down("shift") && p.moving;
  p.sprinting = wantSprint && state.stamina > 0.02;
  state.stamina = clamp(state.stamina + (p.sprinting ? -dt * 0.32 : dt * 0.22), 0, 1);
  if (p.moving) {
    const speed = p.sprinting ? 335 : 205;
    moveActor(p, (mx / len) * speed * dt, (my / len) * speed * dt, 15);
    p.heading = Math.atan2(my, mx);
    if (mx !== 0) p.face = mx > 0 ? 1 : -1;
    if (p.sprinting && rng() < 0.5) {
      state.particles.push({
        x: p.x + (rng() - 0.5) * 16, y: p.y + 2, vx: -mx * 30, vy: -14,
        life: 0.55, age: 0, color: "rgba(222,199,156,0.8)", r: 3.4,
      });
    }
  } else {
    // Idle: the traveler looks toward the mouse.
    const wx = state.cam.x + input.mouse.x;
    const wy = state.cam.y + input.mouse.y;
    p.heading = Math.atan2(wy - p.y, wx - p.x);
    p.face = wx >= p.x ? 1 : -1;
  }
}

function updateCart(dt) {
  const cart = state.cart;
  const accel = input.down("w", "arrowup") ? 460 : 0;
  const brake = input.down("s", "arrowdown") ? 520 : 0;
  cart.speed += accel * dt;
  cart.speed -= brake * dt * (cart.speed > 4 ? 1 : 0.45);
  cart.speed -= cart.speed * dt * 0.55; // rolling drag
  cart.speed = clamp(cart.speed, -150, 560);
  const steer = (input.down("a", "arrowleft") ? -1 : 0) + (input.down("d", "arrowright") ? 1 : 0);
  if (Math.abs(cart.speed) > 6) {
    cart.angle += steer * dt * 1.9 * Math.sign(cart.speed) * clamp(Math.abs(cart.speed) / 240, 0.35, 1);
  }
  const nx = cart.x + Math.cos(cart.angle) * cart.speed * dt;
  const ny = cart.y + Math.sin(cart.angle) * cart.speed * dt;
  if (!blocked(nx, ny, 26)) {
    cart.x = nx;
    cart.y = ny;
  } else {
    cart.speed *= -0.22; // a gentle bounce off stone and shore
  }
  cart.wheelSpin += (cart.speed * dt) / 13;
  state.player.x = cart.x;
  state.player.y = cart.y;
  state.player.heading = cart.angle;
  state.player.face = Math.cos(cart.angle) >= 0 ? 1 : -1;
  state.player.moving = Math.abs(cart.speed) > 12;
  if (Math.abs(cart.speed) > 260 && rng() < 0.85) {
    state.particles.push({
      x: cart.x - Math.cos(cart.angle) * 40 + (rng() - 0.5) * 22,
      y: cart.y - Math.sin(cart.angle) * 40 + 8,
      vx: -Math.cos(cart.angle) * 70, vy: -26,
      life: 0.8, age: 0, color: "rgba(222,199,156,0.75)", r: 4.6,
    });
  }
}

function updateNpcs(dt) {
  for (const n of state.npcs) {
    n.questMark =
      (n.id === "mara" && state.chapter === 0) ||
      (n.id === "ivo" && state.chapter === 2);
    const d = dist(n.x, n.y, n.tx, n.ty);
    if (d < 8) {
      n.moving = false;
      n.wait -= dt;
      if (n.wait <= 0) {
        n.wait = 2.5 + rng() * 4;
        n.tx = n.home[0] + (rng() - 0.5) * 190;
        n.ty = n.home[1] + (rng() - 0.5) * 130;
        if (isWater(n.tx, n.ty)) { n.tx = n.home[0]; n.ty = n.home[1]; }
      }
    } else {
      n.moving = true;
      const speed = 52;
      n.x += ((n.tx - n.x) / d) * speed * dt;
      n.y += ((n.ty - n.y) / d) * speed * dt;
      n.face = n.tx >= n.x ? 1 : -1;
    }
    // Villagers turn to face a nearby traveler.
    if (dist(n.x, n.y, state.player.x, state.player.y) < 120) {
      n.face = state.player.x >= n.x ? 1 : -1;
      n.moving = false;
    }
  }
}

function nearestInteractable() {
  const p = state.player;
  if (state.inCart) return { kind: "exit-cart", label: "E — step out of the dune-cart" };
  const cartD = dist(p.x, p.y, state.cart.x, state.cart.y);
  if (cartD < 84) return { kind: "enter-cart", label: "E — drive the dune-cart" };
  for (const n of state.npcs) {
    if (dist(p.x, p.y, n.x, n.y) < 78) return { kind: "talk", npc: n, label: `E — talk to ${n.name}` };
  }
  for (const b of state.beacons) {
    if (!b.lit && dist(p.x, p.y, b.x, b.y) < 84) {
      return { kind: "beacon", beacon: b, label: `E — light the ${b.place} beacon` };
    }
  }
  if (dist(p.x, p.y, 1420, 1310) < 96) {
    return {
      kind: "fountain",
      label: state.chapter === 4 ? "E — wake the ember fountain" : "E — the ember fountain",
    };
  }
  return null;
}

function advanceChapter(next, message) {
  state.chapter = next;
  toast(message, 4.2);
  sfx.quest();
}

function interact() {
  const hit = nearestInteractable();
  if (!hit) return;
  const p = state.player;
  if (hit.kind === "enter-cart") {
    state.inCart = true;
    p.x = state.cart.x;
    p.y = state.cart.y;
    sfx.cart();
    toast("Dune-cart — W to roll, A/D to steer, S to brake");
  } else if (hit.kind === "exit-cart") {
    state.inCart = false;
    state.cart.speed = 0;
    moveActor(p, -Math.sin(state.cart.angle) * 56, Math.cos(state.cart.angle) * 56 + 18, 15);
  } else if (hit.kind === "beacon") {
    hit.beacon.lit = true;
    sfx.beacon();
    burst(hit.beacon.x, hit.beacon.y - 66, "#ffb84d", 42, 170);
    const lit = state.beacons.filter((b) => b.lit).length;
    if (state.chapter === 3 && lit === state.beacons.length) {
      advanceChapter(4, "Three fires burn — return to the ember fountain");
    } else {
      toast(`${hit.beacon.place} beacon lit (${lit} of 3)`);
    }
  } else if (hit.kind === "fountain") {
    if (state.chapter === 4) {
      sfx.finale();
      burst(1420, 1220, "#ffd166", 90, 240);
      burst(1420, 1220, "#ff9e6d", 60, 180);
      state.dayT = 0.3;
      say("The Ember Fountain", "Light pours back into the valley — market, harbor, observatory and hollow all answer. Emberfall Vale is awake, and every road in it is yours.");
      advanceChapter(5, "The valley is lit — free roam");
    } else {
      say("The Ember Fountain", state.chapter < 2
        ? "Its flame is a candle where a bonfire should be. The fallen sun shards will mend it."
        : "Warm, patient, waiting for the three beacons to answer it.");
    }
  } else if (hit.kind === "talk") {
    const n = hit.npc;
    if (n.id === "mara" && state.chapter === 0) {
      say(n.name, n.lines[0]);
      advanceChapter(1, "Chapter II — recover the three sun shards");
    } else if (n.id === "ivo" && state.chapter === 2) {
      say(n.name, "Mara's star-charts, and not a crease in them. " + n.lines[0]);
      state.dayT = 0.86; // dusk falls for the beacon chapter
      advanceChapter(3, "Chapter IV — light the three beacons");
    } else if (n.id === "mara" && state.chapter === 1) {
      const left = state.shards.filter((s) => !s.taken).map((s) => s.place).join(", ");
      say(n.name, `The shards still out there: ${left}. Your map (M) marks them gold.`);
    } else {
      say(n.name, n.lines[0]);
    }
  }
}

function updatePickups() {
  const p = state.player;
  for (const c of world.coins) {
    if (!c.taken && dist(p.x, p.y, c.x, c.y) < 40) {
      c.taken = true;
      state.coins += 1;
      sfx.coin();
      burst(c.x, c.y - 14, "#ffd166", 8, 70);
    }
  }
  for (const s of state.shards) {
    if (!s.taken && dist(p.x, p.y, s.x, s.y) < 52) {
      s.taken = true;
      sfx.shard();
      burst(s.x, s.y - 26, "#ffd166", 46, 190);
      const held = state.shards.filter((q) => q.taken).length;
      if (state.chapter === 1 && held === state.shards.length) {
        say("Mara's Letter", "All three suns, safe in your satchel. Now the star-charts in this parcel must reach Ivo at Starwatch Observatory, east over the north bridge. — M.");
        advanceChapter(2, "Chapter III — carry the star-charts to Ivo");
      } else {
        toast(`Sun shard recovered from ${s.place} (${held} of 3)`);
      }
    }
  }
}

function updateParticles(dt) {
  for (const pt of state.particles) {
    pt.age += dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 130 * dt;
    pt.vx *= 0.985;
  }
  state.particles = state.particles.filter((pt) => pt.age < pt.life);
}

function update(dt, time) {
  if (!state.started) {
    if (input.justPressed("enter", " ") || input.mouse.clicked) {
      state.started = true;
      wakeAudio();
      toast("Chapter I — speak with Mara in Emberfall Market", 4);
    }
    updateNpcs(dt);
    return;
  }
  if (input.justPressed("m")) state.mapOpen = !state.mapOpen;
  if (input.justPressed("escape")) {
    if (state.mapOpen) state.mapOpen = false;
    else if (state.dialogue) state.dialogue = null;
  }
  if (state.dialogue && input.justPressed("e", "enter")) {
    state.dialogue = null;
    input.endFrame();
    return;
  }
  if (!state.mapOpen && !state.dialogue) {
    updatePlayer(dt, time);
    if (input.justPressed("e")) interact();
    updatePickups();
  }
  updateNpcs(dt);
  updateParticles(dt);
  for (const c of clouds) {
    c.x += c.v * dt;
    if (c.x - c.r > WORLD_W) c.x = -c.r;
  }
  for (const b of birds) {
    b.x += b.v * dt;
    b.y += Math.sin(time * 0.7 + b.phase) * 12 * dt;
    if (b.x > WORLD_W + 120) { b.x = -120; b.y = 240 + rng() * 1900; }
  }
  // The day drifts slowly; chapters also set it for their mood.
  state.dayT = clamp(state.dayT + dt * 0.0016, 0.08, 0.94);
  // Camera glides after the traveler, looking a little ahead of travel.
  const lookX = state.inCart ? Math.cos(state.cart.angle) * 90 : 0;
  const lookY = state.inCart ? Math.sin(state.cart.angle) * 60 : 0;
  const tx = clamp(state.player.x + lookX - VIEW_W / 2, 0, WORLD_W - VIEW_W);
  const ty = clamp(state.player.y + lookY - VIEW_H / 2, 0, WORLD_H - VIEW_H);
  state.cam.x += (tx - state.cam.x) * Math.min(1, dt * 4.2);
  state.cam.y += (ty - state.cam.y) * Math.min(1, dt * 4.2);
}

function inView(x, y, margin = 220) {
  return x > state.cam.x - margin && x < state.cam.x + VIEW_W + margin &&
         y > state.cam.y - margin && y < state.cam.y + VIEW_H + margin;
}

function drawLandmarkLabel(lm) {
  if (!inView(lm.x, lm.y, 60)) return;
  ctx.save();
  ctx.font = "bold 16px Georgia, serif";
  ctx.textAlign = "center";
  const w = ctx.measureText(lm.name).width + 22;
  const ly = lm.y - (lm.kind === "lighthouse" ? 318 : lm.kind === "keep" ? 340 : 238);
  ctx.fillStyle = "rgba(18,30,40,0.62)";
  ctx.beginPath();
  ctx.roundRect(lm.x - state.cam.x - w / 2, ly - state.cam.y - 19, w, 27, 8);
  ctx.fill();
  ctx.fillStyle = "#fff3cf";
  ctx.fillText(lm.name, lm.x - state.cam.x, ly - state.cam.y);
  ctx.restore();
}

function drawWorld(time) {
  const cam = state.cam;
  ctx.drawImage(terrain, cam.x, cam.y, VIEW_W, VIEW_H, 0, 0, VIEW_W, VIEW_H);
  // Live water shimmer.
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.4)";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const wx = cam.x + ((i * 173 + Math.sin(time * 0.8 + i) * 22) % VIEW_W);
    const wy = cam.y + ((i * 291) % VIEW_H);
    if (!isWater(wx, wy)) continue;
    ctx.beginPath();
    ctx.moveTo(wx - cam.x, wy - cam.y);
    ctx.lineTo(wx - cam.x + 22, wy - cam.y);
    ctx.stroke();
  }
  ctx.restore();
  drawRouteInWorld(ctx, state, cam, time);
  // Flowers and wheat, cheap dots in view.
  for (const f of world.flowers) {
    if (!inView(f.x, f.y, 10)) continue;
    ctx.fillStyle = f.c;
    ctx.beginPath();
    ctx.arc(f.x - cam.x, f.y - cam.y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(201,162,77,0.8)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const w of world.wheat) {
    if (!inView(w.x, w.y, 10)) continue;
    const sway = Math.sin(time * 1.6 + w.p) * 3;
    ctx.moveTo(w.x - cam.x, w.y - cam.y);
    ctx.lineTo(w.x - cam.x + sway, w.y - cam.y - 17);
  }
  ctx.stroke();
  for (const c of world.coins) if (inView(c.x, c.y, 40)) {
    ctx.save(); ctx.translate(-cam.x, -cam.y); drawCoin(ctx, c, time); ctx.restore();
  }
  for (const s of state.shards) if (inView(s.x, s.y, 90)) {
    ctx.save(); ctx.translate(-cam.x, -cam.y); drawShard(ctx, s, time); ctx.restore();
  }
  // Everything upright, sorted by its feet so nearer things overlap farther.
  const drawables = [];
  for (const t of world.trees) if (inView(t.x, t.y)) drawables.push({ y: t.y, fn: () => drawTree(ctx, t, time) });
  for (const r of world.rocks) if (inView(r.x, r.y)) drawables.push({ y: r.y, fn: () => drawRock(ctx, r) });
  for (const h of world.houses) if (inView(h.x, h.y)) drawables.push({ y: h.y + h.h / 2, fn: () => drawHouse(ctx, h, time) });
  for (const b of world.boats) if (inView(b.x, b.y)) drawables.push({ y: b.y, fn: () => drawBoat(ctx, b, time) });
  for (const b of state.beacons) if (inView(b.x, b.y)) drawables.push({ y: b.y, fn: () => drawBeacon(ctx, b, time) });
  const beaconsLit = state.beacons.filter((b) => b.lit).length;
  for (const lm of LANDMARKS) {
    if (!inView(lm.x, lm.y, 420)) continue;
    const fn = {
      market: () => drawMarketStalls(ctx, time),
      lighthouse: () => drawLighthouse(ctx, lm.x, lm.y, time, state.beacons[0].lit || state.dayT > 0.8),
      windmill: () => drawWindmill(ctx, lm.x, lm.y, time),
      observatory: () => drawObservatory(ctx, lm.x, lm.y, time),
      keep: () => drawKeep(ctx, lm.x, lm.y, time, state.beacons[1].lit),
      crystal: () => drawCrystalHollow(ctx, lm.x, lm.y, time, state.beacons[2].lit),
      harbor: () => {},
      lake: () => {},
    }[lm.kind];
    if (fn) drawables.push({ y: lm.y + 30, fn });
  }
  for (const n of state.npcs) if (inView(n.x, n.y)) drawables.push({ y: n.y, fn: () => drawVillager(ctx, n, time) });
  drawables.push({ y: state.cart.y + 6, fn: () => drawCart(ctx, state.cart, time, state.inCart) });
  if (!state.inCart) drawables.push({ y: state.player.y, fn: () => drawTraveler(ctx, state.player, time) });
  drawables.sort((a, b) => a.y - b.y);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  for (const d of drawables) d.fn();
  ctx.restore();
  for (const lm of LANDMARKS) if (lm.kind !== "harbor" && lm.kind !== "lake") drawLandmarkLabel(lm);
  // Particles.
  for (const pt of state.particles) {
    ctx.save();
    ctx.globalAlpha = 1 - pt.age / pt.life;
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x - cam.x, pt.y - cam.y, pt.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Cloud shadows drifting over the valley.
  ctx.save();
  ctx.fillStyle = "rgba(30,50,60,0.13)";
  for (const c of clouds) {
    if (!inView(c.x, c.y, c.r)) continue;
    ctx.beginPath();
    ctx.ellipse(c.x - cam.x, c.y - cam.y, c.r, c.r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Birds.
  ctx.save();
  ctx.strokeStyle = "rgba(40,55,70,0.75)";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  for (const b of birds) {
    for (let i = 0; i < 5; i++) {
      const bx = b.x - i * 34 - cam.x;
      const by = b.y + Math.abs(i - 2) * 13 - cam.y;
      const flap = Math.sin(time * 7 + b.phase + i) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 9, by + flap);
      ctx.quadraticCurveTo(bx, by - 4, bx + 1, by);
      ctx.quadraticCurveTo(bx + 3, by - 4, bx + 11, by + flap);
      ctx.stroke();
    }
  }
  ctx.restore();
  void beaconsLit;
}

function drawDayTint() {
  const t = state.dayT;
  let color = null;
  if (t > 0.62 && t <= 0.8) color = `rgba(255,150,70,${(t - 0.62) * 0.85})`;       // golden hour
  else if (t > 0.8) color = `rgba(38,48,96,${0.15 + (t - 0.8) * 1.5})`;            // dusk
  else if (t < 0.2) color = `rgba(255,170,110,${(0.2 - t) * 0.7})`;               // dawn
  if (!color) return;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const v = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.42, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.95);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(12,18,34,0.34)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function render(time) {
  drawWorld(time);
  drawDayTint();
  if (!state.started) {
    drawTitle(ctx, time);
    return;
  }
  drawQuestPanel(ctx, state);
  drawCompass(ctx, state);
  drawMinimap(ctx, state, minimapImg);
  drawCounters(ctx, state);
  drawControls(ctx);
  const hit = state.mapOpen || state.dialogue ? null : nearestInteractable();
  if (hit) drawPrompt(ctx, hit.label);
  drawToast(ctx, state.toast, perfNow());
  drawDialogue(ctx, state.dialogue);
  if (state.mapOpen) drawFullMap(ctx, state, minimapImg);
  // Mouse aim reticle.
  ctx.save();
  ctx.strokeStyle = "rgba(255,243,207,0.8)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(input.mouse.x, input.mouse.y, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,243,207,0.9)";
  ctx.fillRect(input.mouse.x - 1, input.mouse.y - 1, 2, 2);
  ctx.restore();
}

// Screenshot presets (?shot=1..4): real scenes of the game, posed so each
// still shows a different district, the route, and the task at hand.
function applyShotPreset() {
  const shot = new URLSearchParams(location.search).get("shot");
  if (!shot) return;
  state.started = true;
  const place = (x, y, chapter, dayT) => {
    state.player.x = x;
    state.player.y = y;
    state.chapter = chapter;
    state.dayT = dayT;
    state.cam.x = clamp(x - VIEW_W / 2, 0, WORLD_W - VIEW_W);
    state.cam.y = clamp(y - VIEW_H / 2, 0, WORLD_H - VIEW_H);
  };
  if (shot === "1") {
    // Cover: market plaza, fountain, Mara, the cart, route to a shard.
    place(1330, 1345, 1, 0.7);
    state.cart.x = 1470; state.cart.y = 1370; state.cart.angle = -0.45;
    state.coins = 12;
  } else if (shot === "2") {
    // Gullhaven at dusk: lighthouse lit, harbor, beacon chapter.
    place(705, 2052, 3, 0.88);
    state.shards.forEach((s) => { s.taken = true; });
    state.beacons[0].lit = true;
    state.cart.x = 855; state.cart.y = 2005; state.cart.angle = 0.35;
    state.coins = 27;
  } else if (shot === "3") {
    // Driving the north bridge toward the observatory, parcel aboard.
    place(0, 0, 2, 0.42);
    state.shards.forEach((s) => { s.taken = true; });
    state.inCart = true;
    state.cart.x = 2108; state.cart.y = 762; state.cart.angle = -0.06; state.cart.speed = 0;
    state.player.x = state.cart.x; state.player.y = state.cart.y;
    state.cam.x = clamp(state.cart.x - VIEW_W / 2, 0, WORLD_W - VIEW_W);
    state.cam.y = clamp(state.cart.y - VIEW_H / 2, 0, WORLD_H - VIEW_H);
    state.coins = 19;
  } else if (shot === "4") {
    // The full valley map with route, landmarks and outstanding shards.
    place(1420, 1280, 1, 0.45);
    state.mapOpen = true;
    state.coins = 12;
  }
}
applyShotPreset();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt, now / 1000);
  render(now / 1000);
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
