// actors.js — everyone and everything that moves: the walker, 8 wandering
// townsfolk, fleeing deer, birds, the cinder-cart and the river boat.
// Route choice matters here: the cart loves roads, the boat loves water,
// and walking is the only way through forest and ruins.

import { NPC_DEFS, WORLD, distanceToRiver, distanceToRoads, seededRandom } from "./world-data.js";

export function createPlayer() {
  return {
    x: 560, y: 1780, vx: 0, vy: 0, facing: 1, walkPhase: 0,
    mode: "foot", // "foot" | "cart" | "boat"
    stamina: 100, speedNow: 0, clickTarget: null,
  };
}

export function createVehicles() {
  return {
    cart: { kind: "cart", name: "Cinder-Cart", x: 690, y: 1710, angle: 0.2 },
    boat: { kind: "boat", name: "River Boat", x: 2330, y: 1600, angle: 0.9 },
  };
}

export function createTownsfolk() {
  const rand = seededRandom(777);
  return NPC_DEFS.map((def) => ({
    ...def,
    homeX: def.x, homeY: def.y,
    tx: def.x, ty: def.y,
    wait: rand() * 3,
    phase: rand() * Math.PI * 2,
  }));
}

export function createWildlife() {
  const rand = seededRandom(4242);
  const deer = Array.from({ length: 7 }, () => ({
    x: 250 + rand() * 700, y: 250 + rand() * 700, vx: 0, vy: 0, phase: rand() * 9,
  }));
  const birds = Array.from({ length: 14 }, () => ({
    x: rand() * WORLD.width, y: rand() * WORLD.height,
    vx: 26 + rand() * 30, vy: (rand() - 0.5) * 14, phase: rand() * 9,
  }));
  return { deer, birds };
}

// Top speed in world units per second for the player's current mode and
// the ground under them — this is the number the HUD speedometer shows.
export function topSpeedFor(state) {
  const p = state.player;
  if (p.mode === "cart") {
    const onRoad = distanceToRoads(p.x, p.y) < 46;
    return (onRoad ? 430 : 165) * (state.upgrades.turbo ? 1.45 : 1);
  }
  if (p.mode === "boat") {
    const onWater = distanceToRiver(p.x, p.y) < 60;
    return (onWater ? 380 : 90) * (state.upgrades.sail ? 1.5 : 1);
  }
  const inWater = distanceToRiver(p.x, p.y) < 34;
  return (inWater ? 105 : 235) * (state.upgrades.boots ? 1.35 : 1);
}

export function updatePlayer(state, input, dt) {
  const p = state.player;
  let dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  if (dx === 0 && dy === 0 && p.clickTarget) {
    const tx = p.clickTarget.x - p.x;
    const ty = p.clickTarget.y - p.y;
    if (Math.hypot(tx, ty) < 18) p.clickTarget = null;
    else { dx = tx; dy = ty; }
  } else if (dx !== 0 || dy !== 0) {
    p.clickTarget = null;
  }
  const len = Math.hypot(dx, dy) || 1;
  const sprinting = input.sprint && p.mode === "foot" && p.stamina > 1 && (dx !== 0 || dy !== 0);
  const top = topSpeedFor(state) * (sprinting ? 1.55 : 1);
  const accel = p.mode === "foot" ? 9 : 3.2; // vehicles have weight
  p.vx += ((dx / len) * (dx || dy ? top : 0) - p.vx) * Math.min(1, accel * dt);
  p.vy += ((dy / len) * (dx || dy ? top : 0) - p.vy) * Math.min(1, accel * dt);
  p.x = clamp(p.x + p.vx * dt, 40, WORLD.width - 40);
  p.y = clamp(p.y + p.vy * dt, 40, WORLD.height - 40);
  p.speedNow = Math.hypot(p.vx, p.vy);
  if (Math.abs(p.vx) > 12) p.facing = Math.sign(p.vx);
  p.walkPhase += dt * (2 + p.speedNow / 26);
  p.stamina = clamp(p.stamina + (sprinting ? -26 : 15) * dt, 0, 100);
  const vehicle = state.vehicles[p.mode];
  if (vehicle) {
    vehicle.x = p.x;
    vehicle.y = p.y;
    if (p.speedNow > 20) vehicle.angle = Math.atan2(p.vy, p.vx);
  }
}

export function nearestVehicle(state, maxDist = 110) {
  const p = state.player;
  let best = null;
  for (const vehicle of Object.values(state.vehicles)) {
    const d = Math.hypot(vehicle.x - p.x, vehicle.y - p.y);
    if (d < maxDist && (!best || d < best.dist)) best = { vehicle, dist: d };
  }
  return best;
}

export function toggleVehicle(state) {
  const p = state.player;
  if (p.mode !== "foot") {
    p.mode = "foot";
    p.x += 34;
    return `You step off. Walk with WASD, or press F to ride again.`;
  }
  const near = nearestVehicle(state);
  if (!near) return null;
  p.mode = near.vehicle.kind;
  p.x = near.vehicle.x;
  p.y = near.vehicle.y;
  return near.vehicle.kind === "cart"
    ? "Cinder-cart! Fast on tan roads, slow in fields. F to hop off."
    : "River boat! Follow the blue water to the coast. F to step ashore.";
}

export function updateTownsfolk(state, dt) {
  for (const npc of state.npcs) {
    const dx = npc.tx - npc.x;
    const dy = npc.ty - npc.y;
    const d = Math.hypot(dx, dy);
    if (d < 8) {
      npc.wait -= dt;
      if (npc.wait <= 0) {
        npc.tx = npc.homeX + (Math.random() - 0.5) * 260;
        npc.ty = npc.homeY + (Math.random() - 0.5) * 200;
        npc.wait = 1.5 + Math.random() * 3;
      }
    } else {
      npc.x += (dx / d) * 42 * dt;
      npc.y += (dy / d) * 42 * dt;
      npc.phase += dt * 7;
    }
  }
}

export function updateWildlife(state, dt) {
  const p = state.player;
  for (const deer of state.wildlife.deer) {
    const dx = deer.x - p.x;
    const dy = deer.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d < 210) {
      deer.vx += (dx / (d || 1)) * 520 * dt;
      deer.vy += (dy / (d || 1)) * 520 * dt;
    }
    deer.vx *= 0.92;
    deer.vy *= 0.92;
    deer.x = clamp(deer.x + deer.vx * dt, 60, WORLD.width - 60);
    deer.y = clamp(deer.y + deer.vy * dt, 60, WORLD.height - 60);
    deer.phase += dt * (3 + Math.hypot(deer.vx, deer.vy) / 30);
  }
  for (const bird of state.wildlife.birds) {
    bird.x += bird.vx * dt;
    bird.y += bird.vy * dt + Math.sin(bird.phase += dt * 6) * 0.4;
    if (bird.x > WORLD.width + 60) { bird.x = -60; bird.y = Math.random() * WORLD.height; }
  }
}

export function nearestNpc(state, maxDist = 96) {
  const p = state.player;
  let best = null;
  for (const npc of state.npcs) {
    const d = Math.hypot(npc.x - p.x, npc.y - p.y);
    if (d < maxDist && (!best || d < best.dist)) best = { npc, dist: d };
  }
  return best;
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}
