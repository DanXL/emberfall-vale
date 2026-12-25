// main.js — Emberfall Vale v2 game loop and wiring.
// Open world: 6 districts, 9 quests, cart & boat, 24 glow shards,
// 7 shrine lanterns, 4 upgrades, 8 townsfolk, day/night cycle,
// minimap + full map. Keyboard and mouse, no network, no build step.

import { LANTERNS, LANDMARKS, UPGRADES, buildShards, buildVegetation } from "./world-data.js";
import { checkQuestCompletion } from "./quests.js";
import {
  createPlayer, createTownsfolk, createVehicles, createWildlife,
  nearestNpc, nearestVehicle, toggleVehicle,
  updatePlayer, updateTownsfolk, updateWildlife,
} from "./actors.js";
import { VIEW, cameraFor, drawWorld } from "./render-world.js";
import { drawHud } from "./render-hud.js";
import { drawFullMap, drawMinimap, fullMapClickToWorld } from "./minimap.js";
import { playChime, toggleSound } from "./audio.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
document.getElementById("fallback").style.display = "none";

function createGameState() {
  return {
    player: createPlayer(),
    vehicles: createVehicles(),
    npcs: createTownsfolk(),
    wildlife: createWildlife(),
    vegetation: buildVegetation(),
    shardsOnGround: buildShards(),
    lanterns: LANTERNS.map((l) => ({ ...l, lit: false })),
    shards: 0,
    questIndex: 0,
    level: 1,
    xp: 0,
    upgrades: { boots: false, lantern: false, turbo: false, sail: false },
    clock: 9.2,
    timeScale: 1,
    waypoint: null,
    dialogue: null,
    showMap: false,
    showHelp: false,
    showUpgrades: false,
    banner: "🔥 Seven lanterns have gone dark. Speak with Mayor Brindle!",
    bannerUntil: performance.now() + 6000,
    prompt: null,
    visitedLandmarks: new Set(),
    frozenForShot: false,
  };
}

const state = createGameState();
const input = { up: false, down: false, left: false, right: false, sprint: false };

// Screenshot presets (?shot=cover|cart|map|night): real mid-game states —
// progress, vehicles, dialogue and the map — posed for the camera.
function applyShotPreset(name) {
  const p = state.player;
  const lit = (ids) => state.lanterns.forEach((l) => { l.lit = ids.includes(l.id); });
  const taken = (n) => state.shardsOnGround.forEach((s, i) => { s.taken = i < n; });
  if (name === "cover") {
    Object.assign(p, { x: 620, y: 1880, mode: "foot", stamina: 86 });
    state.vehicles.cart.x = 850; state.vehicles.cart.y = 1930; state.vehicles.cart.angle = 0.15;
    state.questIndex = 3; state.shards = 14; state.level = 3; state.xp = 210;
    state.upgrades.boots = true; state.upgrades.lantern = true;
    state.clock = 10.35; lit(["l-town", "l-pine", "l-fields"]); taken(10);
    state.banner = "✔ Quest complete! +3 shards ◆";
  } else if (name === "cart") {
    Object.assign(p, { x: 1200, y: 1600, mode: "cart", speedNow: 395, vx: 395, stamina: 100 });
    state.vehicles.cart.x = p.x; state.vehicles.cart.y = p.y; state.vehicles.cart.angle = -0.06;
    state.questIndex = 3; state.shards = 11; state.level = 3; state.xp = 150;
    state.upgrades.boots = true; state.upgrades.turbo = true;
    state.clock = 15.65; lit(["l-town", "l-pine"]); taken(8);
    state.banner = "🛒 Roads = fast · fields = slow";
  } else if (name === "map") {
    Object.assign(p, { x: 2520, y: 1700, mode: "boat", speedNow: 0 });
    state.vehicles.boat.x = p.x; state.vehicles.boat.y = p.y;
    state.questIndex = 5; state.shards = 17; state.level = 4; state.xp = 260;
    state.upgrades.boots = true; state.upgrades.lantern = true; state.upgrades.sail = true;
    state.clock = 16.4; lit(["l-town", "l-pine", "l-fields", "l-ruins"]); taken(13);
    state.showMap = true;
    state.banner = null;
  } else if (name === "night") {
    Object.assign(p, { x: 2320, y: 1720, mode: "boat", speedNow: 210, vx: 150, vy: -60 });
    state.vehicles.boat.x = p.x; state.vehicles.boat.y = p.y; state.vehicles.boat.angle = -0.35;
    state.questIndex = 6; state.shards = 19; state.level = 4; state.xp = 320;
    state.upgrades.boots = true; state.upgrades.lantern = true; state.upgrades.sail = true;
    state.clock = 21.15; lit(["l-town", "l-pine", "l-fields", "l-ruins", "l-sun"]); taken(15);
    const captain = state.npcs.find((n) => n.name === "Captain Ise");
    state.dialogue = { name: captain.name, role: captain.role, line: captain.line };
    state.banner = "🌙 Night — lanterns guide you";
  } else {
    return;
  }
  state.bannerUntil = performance.now() + 60000;
  state.frozenForShot = true;
}

applyShotPreset(new URLSearchParams(location.search).get("shot"));

function showBanner(message, ms = 4600) {
  state.banner = message;
  state.bannerUntil = performance.now() + ms;
}

function announceQuest(event) {
  const message = checkQuestCompletion(state, event);
  if (message) {
    showBanner(`✔ ${message}`, 5600);
    playChime("quest");
  }
}

function interact() {
  if (state.dialogue) {
    state.dialogue = null;
    return;
  }
  const p = state.player;
  const lantern = state.lanterns.find((l) => Math.hypot(l.x - p.x, l.y - p.y) < 96);
  if (lantern && !lantern.lit) {
    lantern.lit = true;
    playChime("lantern");
    const count = state.lanterns.filter((l) => l.lit).length;
    showBanner(`🔥 ${lantern.name} relit! ${count}/7 lanterns glow again.`);
    announceQuest({ type: "lantern", id: lantern.id });
    return;
  }
  const near = nearestNpc(state);
  if (near) {
    state.dialogue = { name: near.npc.name, role: near.npc.role, line: near.npc.line };
    playChime("talk");
    announceQuest({ type: "talk", name: near.npc.name });
  }
}

function buyUpgrade(index) {
  const upgrade = UPGRADES[index];
  if (!upgrade || state.upgrades[upgrade.id]) return;
  if (state.shards < upgrade.cost) {
    showBanner(`◆ ${upgrade.name} costs ${upgrade.cost} shards — you hold ${state.shards}. Explore off-road!`);
    return;
  }
  state.shards -= upgrade.cost;
  state.upgrades[upgrade.id] = true;
  playChime("quest");
  showBanner(`⬆ ${upgrade.name} yours! ${upgrade.desc}.`);
}

function updatePrompt() {
  if (state.dialogue || state.showMap || state.showHelp || state.showUpgrades) {
    state.prompt = null;
    return;
  }
  const p = state.player;
  const lantern = state.lanterns.find((l) => !l.lit && Math.hypot(l.x - p.x, l.y - p.y) < 96);
  if (lantern) { state.prompt = `E — light the ${lantern.name} 🔥`; return; }
  const near = nearestNpc(state);
  if (near) { state.prompt = `E — talk to ${near.npc.name} 💬`; return; }
  if (p.mode !== "foot") { state.prompt = "F — hop off and walk"; return; }
  const vehicle = nearestVehicle(state);
  if (vehicle) {
    state.prompt = vehicle.vehicle.kind === "cart"
      ? "F — ride the cinder-cart 🛒 (fast on roads)"
      : "F — sail the river boat ⛵ (fast on water)";
    return;
  }
  state.prompt = null;
}

function collectShardsAndLandmarks() {
  const p = state.player;
  for (const shard of state.shardsOnGround) {
    if (!shard.taken && Math.hypot(shard.x - p.x, shard.y - p.y) < 48) {
      shard.taken = true;
      state.shards += 1;
      playChime("shard");
      const found = state.shardsOnGround.filter((s) => s.taken).length;
      showBanner(`◆ Glow shard found! ${found}/24 in the vale · you hold ${state.shards}.`);
      announceQuest({ type: "shards" });
    }
  }
  for (const lm of LANDMARKS) {
    if (Math.hypot(lm.x - p.x, lm.y - p.y) < 130 && !state.visitedLandmarks.has(lm.id)) {
      state.visitedLandmarks.add(lm.id);
      announceQuest({ type: "reach", id: lm.id });
      if (!state.banner || performance.now() > state.bannerUntil) {
        showBanner(`★ ${lm.name} discovered! Landmarks visited: ${state.visitedLandmarks.size}/8.`);
      }
    }
  }
  if (state.waypoint && Math.hypot(state.waypoint.x - p.x, state.waypoint.y - p.y) < 40) {
    state.waypoint = null;
    showBanner("◆ Waypoint reached. Press M to set another.");
  }
}

const KEYMAP = {
  KeyW: "up", ArrowUp: "up", KeyS: "down", ArrowDown: "down",
  KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right",
  ShiftLeft: "sprint", ShiftRight: "sprint",
};

window.addEventListener("keydown", (event) => {
  if (KEYMAP[event.code]) {
    input[KEYMAP[event.code]] = true;
    event.preventDefault();
    return;
  }
  if (event.repeat) return;
  if (event.code === "KeyE") interact();
  else if (event.code === "KeyF") {
    const message = toggleVehicle(state);
    if (message) showBanner(message);
  } else if (event.code === "KeyM") state.showMap = !state.showMap;
  else if (event.code === "KeyU") state.showUpgrades = !state.showUpgrades;
  else if (event.code === "KeyH") state.showHelp = !state.showHelp;
  else if (event.code === "KeyN") showBanner(toggleSound() ? "🔊 Sound on" : "🔇 Sound off", 1800);
  else if (event.code === "KeyT") {
    state.timeScale = state.timeScale === 1 ? 10 : 1;
    showBanner(state.timeScale === 1 ? "☀ Time flows normally" : "⏩ Time races — watch day turn to night", 2200);
  } else if (event.code === "Escape") {
    state.showMap = state.showHelp = state.showUpgrades = false;
    state.dialogue = null;
  } else if (state.showUpgrades && ["Digit1", "Digit2", "Digit3", "Digit4"].includes(event.code)) {
    buyUpgrade(Number(event.code.slice(-1)) - 1);
  }
});

window.addEventListener("keyup", (event) => {
  if (KEYMAP[event.code]) input[KEYMAP[event.code]] = false;
});

canvas.addEventListener("click", (event) => {
  const rect = canvas.getBoundingClientRect();
  const mx = ((event.clientX - rect.left) / rect.width) * VIEW.w;
  const my = ((event.clientY - rect.top) / rect.height) * VIEW.h;
  if (state.showMap) {
    const world = fullMapClickToWorld(mx, my);
    if (world) {
      state.waypoint = world;
      state.showMap = false;
      showBanner("◆ Waypoint set — follow the golden route.");
    }
    return;
  }
  const cam = cameraFor(state);
  state.player.clickTarget = { x: cam.x + mx, y: cam.y + my };
});

let last = performance.now();
function gameLoop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.frozenForShot) {
    if (!state.showMap && !state.showHelp) {
      updatePlayer(state, input, dt);
      updateTownsfolk(state, dt);
      updateWildlife(state, dt);
      collectShardsAndLandmarks();
    }
    state.clock = (state.clock + (dt * state.timeScale) / 45) % 24;
    updatePrompt();
  } else {
    updatePrompt();
    if (state.dialogue || state.showMap) state.prompt = null;
  }
  const cam = cameraFor(state);
  drawWorld(ctx, state, cam, now);
  drawHud(ctx, state, now);
  if (!state.showMap) drawMinimap(ctx, state, now);
  if (state.showMap) drawFullMap(ctx, state, now);
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
