// Emberfall Vale — the game loop. Walk or ride across six regions, follow the golden
// route to each quest, light seven shrine lanterns and gather the vale's starshards.
import { WORLD, REGIONS, LANDMARKS, SHRINES, NPCS, CARTS, SHARDS, HOUSES, RIVER, LAKE, regionAt, distanceToRoads } from "./world-data.js";
import { drawGround, drawNature, drawBuildings } from "./terrain.js";
import { drawCharacter, drawNpc, drawCart, drawShrine, drawShard, makeWildlife, updateWildlife, drawWildlife } from "./actors.js";
import { QUESTS, createQuestState, activeQuest, completeActiveQuest, levelFor, questProgress } from "./quests.js";
import { drawMinimap, drawFullMap, mapClickToWorld } from "./minimap.js";
import { unlockAudio, toggleMute, sounds } from "./audio.js";

const canvas = document.getElementById("world");
const ctx = canvas.getContext("2d");
const minimap = document.getElementById("minimap");
const fullmap = document.getElementById("fullmap");
const $ = (id) => document.getElementById(id);

const state = {
  started: false, mapOpen: false, helpOpen: false, time: 0, dayT: 0.12,
  player: { x: 1500, y: 2720, angle: -Math.PI / 2, face: 1, walk: 0, moving: false },
  cam: { x: 0, y: 0, w: 1280, h: 720 },
  keys: new Set(), mouse: { x: 640, y: 360, down: false },
  clickTarget: null, waypoint: null, riding: null,
  carts: CARTS.map((c) => ({ ...c })),
  npcs: NPCS.map((n) => ({ ...n, face: 1, moving: false, wanderT: Math.random() * 6, line: 0 })),
  litShrines: new Set(), shards: new Set(), discovered: new Set(["town"]),
  quests: createQuestState(), region: REGIONS[0], toastUntil: 0, prompt: "",
  particles: [], stepT: 0, birdT: 4,
};
const wildlife = makeWildlife();

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  state.cam.w = canvas.width;
  state.cam.h = canvas.height;
}
window.addEventListener("resize", resize);
resize();

// ---------- input: keyboard and mouse ----------
window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
  state.keys.add(k);
  if (!state.started && (k === "enter" || k === " ")) startGame();
  if (k === "m") toggleMap();
  if (k === "h") toggleHelp();
  if (k === "escape") { setMap(false); setHelp(false); }
  if (k === "e") interact();
  if (k === "f") toggleRide();
  if (k === "n") toast(toggleMute() ? "Sound off (N)" : "Sound on (N)");
});
window.addEventListener("keyup", (e) => state.keys.delete(e.key.toLowerCase()));
canvas.addEventListener("mousemove", (e) => { state.mouse.x = e.clientX; state.mouse.y = e.clientY; });
canvas.addEventListener("mousedown", (e) => {
  unlockAudio();
  if (!state.started || state.mapOpen) return;
  state.clickTarget = { x: state.cam.x + e.clientX, y: state.cam.y + e.clientY };
  burst(state.clickTarget.x, state.clickTarget.y, "#ffd98a", 8);
});
$("start-btn").addEventListener("click", startGame);
$("help-close").addEventListener("click", () => setHelp(false));
fullmap.addEventListener("click", (e) => {
  state.waypoint = mapClickToWorld(fullmap, e);
  toast("⚑ Waypoint set — follow the blue flag on your minimap.");
  setMap(false);
});

function startGame() {
  if (state.started) return;
  state.started = true;
  unlockAudio();
  $("title-screen").hidden = true;
  toast("✦ Warden Sella waits by the fountain — follow the golden ◆ marker.");
  sounds.quest();
}
function setMap(open) {
  state.mapOpen = open;
  $("map-screen").hidden = !open;
  if (open) drawFullMap(fullmap, mapState());
}
function toggleMap() { if (state.started) setMap(!state.mapOpen); }
function setHelp(open) { state.helpOpen = open; $("help-screen").hidden = !open; }
function toggleHelp() { setHelp(!state.helpOpen); }

function toast(text, seconds = 4.2) {
  const el = $("toast");
  el.textContent = text;
  el.classList.add("show");
  state.toastUntil = state.time + seconds;
}
function burst(x, y, color, count = 22) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 150;
    state.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0.9 + Math.random() * 0.7, color });
  }
}

// ---------- quests and interaction ----------
function questTarget() {
  const q = activeQuest(state.quests);
  return q ? q.target : state.waypoint;
}
function finishQuestIf(id) {
  const q = activeQuest(state.quests);
  if (!q || q.id !== id) return;
  completeActiveQuest(state.quests);
  sounds.quest();
  burst(state.player.x, state.player.y - 60, "#ffb35c", 34);
  const next = activeQuest(state.quests);
  toast(`✦ Quest complete: ${q.title} (+◉${q.reward}) — ${q.doneText}` + (next ? ` Next: ${next.title}.` : ""), 6);
  refreshQuestPanel();
}
function nearest(list, maxDist, getXY = (o) => o) {
  let best = null, bestD = maxDist;
  for (const item of list) {
    const p = getXY(item);
    const d = Math.hypot(p.x - state.player.x, p.y - state.player.y);
    if (d < bestD) { bestD = d; best = item; }
  }
  return best;
}
function interact() {
  if (!state.started || state.mapOpen) return;
  const shrine = nearest(SHRINES.filter((s) => !state.litShrines.has(s.id)), 120);
  if (shrine) {
    state.litShrines.add(shrine.id);
    sounds.chime();
    burst(shrine.x, shrine.y - 104, "#ffca6a", 40);
    const questId = { "s-town": "light-town", "s-pine": "light-pine", "s-falls": "light-falls",
      "s-spire": "light-spire", "s-field": "light-field", "s-coast": "light-coast", "s-ash": "light-ash" }[shrine.id];
    toast(`✦ ${shrine.name} lit — ${state.litShrines.size} of 7 lanterns burn.`);
    finishQuestIf(questId);
    refreshQuestPanel();
    return;
  }
  const npc = nearest(state.npcs, 115);
  if (npc) {
    npc.face = state.player.x >= npc.x ? 1 : -1;
    toast(`${npc.name}: “${npc.lines[npc.line % npc.lines.length]}”`, 5);
    npc.line += 1;
    if (npc.id === "sella") finishQuestIf("meet-sella");
  }
}
function toggleRide() {
  if (!state.started || state.mapOpen) return;
  if (state.riding) {
    state.riding = null;
    state.player.x += 56;
    toast("You step down from the cart. The road will keep.");
    sounds.mount();
    return;
  }
  const cart = nearest(state.carts, 130);
  if (cart) {
    state.riding = cart;
    state.player.x = cart.x; state.player.y = cart.y;
    sounds.mount();
    toast("▣ Riding the cinder-cart — fast on roads, slow off them. F to dismount.");
    finishQuestIf("ride-cart");
  }
}

// ---------- movement ----------
function inWater(x, y) {
  if (((x - LAKE.x) / LAKE.rx) ** 2 + ((y - LAKE.y) / LAKE.ry) ** 2 < 1) return true;
  for (let i = 0; i + 1 < RIVER.length; i++) {
    const [ax, ay] = RIVER[i], [bx, by] = RIVER[i + 1];
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    if (Math.hypot(x - (ax + dx * t), y - (ay + dy * t)) < 44) return true;
  }
  return false;
}
function collide(p) {
  p.x = Math.max(46, Math.min(WORLD.w - 46, p.x));
  p.y = Math.max(56, Math.min(WORLD.h - 40, p.y));
  for (const h of HOUSES) pushOut(p, h.x, h.y + 8, Math.max(h.w, h.h) * 0.52);
  for (const lm of LANDMARKS) if (lm.kind !== "bridge") pushOut(p, lm.x, lm.y, 58);
}
function pushOut(p, x, y, r) {
  const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy);
  if (d > 0.01 && d < r) { p.x = x + (dx / d) * r; p.y = y + (dy / d) * r; }
}

function updatePlayer(dt) {
  const p = state.player;
  let mx = 0, my = 0;
  if (state.keys.has("w") || state.keys.has("arrowup")) my -= 1;
  if (state.keys.has("s") || state.keys.has("arrowdown")) my += 1;
  if (state.keys.has("a") || state.keys.has("arrowleft")) mx -= 1;
  if (state.keys.has("d") || state.keys.has("arrowright")) mx += 1;
  if (mx !== 0 || my !== 0) state.clickTarget = null;
  else if (state.clickTarget) {
    const dx = state.clickTarget.x - p.x, dy = state.clickTarget.y - p.y;
    if (Math.hypot(dx, dy) < 18) state.clickTarget = null;
    else { mx = dx; my = dy; }
  }
  const len = Math.hypot(mx, my);
  p.moving = len > 0 && state.started && !state.mapOpen && !state.helpOpen;
  if (!p.moving) return;
  mx /= len; my /= len;
  const running = state.keys.has("shift");
  const onRoad = distanceToRoads(p.x, p.y) < 42;
  let speed;
  if (state.riding) speed = onRoad ? 640 : 315;
  else speed = running ? 415 : 268;
  if (inWater(p.x, p.y) && !onRoad) speed *= 0.52;
  p.x += mx * speed * dt;
  p.y += my * speed * dt;
  p.angle = Math.atan2(my, mx);
  if (Math.abs(mx) > 0.12) p.face = mx > 0 ? 1 : -1;
  p.walk += dt * (state.riding ? 4 : running ? 13 : 9.5);
  collide(p);
  if (state.riding) {
    state.riding.x = p.x; state.riding.y = p.y;
    const target = p.angle;
    let diff = target - state.riding.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    state.riding.angle += diff * Math.min(1, dt * 7);
    if (Math.random() < dt * 14) {
      state.particles.push({ x: p.x - Math.cos(p.angle) * 58, y: p.y - Math.sin(p.angle) * 58,
        vx: -mx * 30, vy: -46 - Math.random() * 30, life: 0.8, color: "#ffb35c" });
    }
  } else {
    state.stepT -= dt;
    if (state.stepT <= 0) { sounds.step(); state.stepT = running ? 0.27 : 0.38; }
  }
  // starshards are gathered by walking through their glow
  for (const shard of SHARDS) {
    if (!state.shards.has(shard.id) && Math.hypot(shard.x - p.x, shard.y - p.y) < 62) {
      state.shards.add(shard.id);
      state.quests.coins += 15; state.quests.xp += 25;
      sounds.shard();
      burst(shard.x, shard.y - 26, "#9fdcff", 26);
      toast(`✧ Starshard gathered (${state.shards.size}/12) · +◉15`);
      refreshQuestPanel();
    }
  }
  const region = regionAt(p.x, p.y);
  if (region.id !== state.region.id) {
    state.region = region;
    $("region-name").textContent = region.name;
    $("region-sub").textContent = region.sub;
    if (!state.discovered.has(region.id)) {
      state.discovered.add(region.id);
      state.quests.xp += 30;
      sounds.discover();
      toast(`✦ Discovered ${region.name} — ${region.sub} (${state.discovered.size}/6 regions)`, 5);
      refreshQuestPanel();
    }
  }
  if (state.waypoint && Math.hypot(state.waypoint.x - p.x, state.waypoint.y - p.y) < 70) {
    state.waypoint = null;
    toast("⚑ Waypoint reached.");
  }
}

function updateNpcs(dt) {
  if (new URLSearchParams(location.search).has("shot")) return; // staged screenshots keep townsfolk posed
  for (const npc of state.npcs) {
    npc.wanderT -= dt;
    const dx = npc.home[0] + Math.sin(state.time * 0.11 + npc.x) * 130 - npc.x;
    const dy = npc.home[1] + Math.cos(state.time * 0.09 + npc.y) * 70 - npc.y;
    const d = Math.hypot(dx, dy);
    npc.moving = d > 26;
    if (npc.moving) {
      npc.x += (dx / d) * 52 * dt;
      npc.y += (dy / d) * 52 * dt;
      npc.face = dx > 0 ? 1 : -1;
    }
  }
}

// ---------- HUD ----------
function refreshQuestPanel() {
  const q = activeQuest(state.quests);
  if (q) {
    $("quest-title").textContent = q.title;
    $("quest-text").textContent = q.text;
    $("quest-reward").textContent = `Reward ◉ ${q.reward}`;
  } else {
    $("quest-title").textContent = "The Vale, Lit ✦";
    $("quest-text").textContent = "All seven lanterns burn. Roam free: gather the last starshards and discover every region.";
    $("quest-reward").textContent = `✦ ${state.litShrines.size}/7 · ✧ ${state.shards.size}/12`;
  }
  $("quest-fill").style.width = `${Math.round(questProgress(state.quests) * 100)}%`;
  $("quest-list").innerHTML = QUESTS.map((item, i) => {
    const cls = i < state.quests.index ? "done" : i === state.quests.index ? "active" : "";
    const mark = i < state.quests.index ? "✓" : i === state.quests.index ? "◆" : "○";
    return `<li class="${cls}">${mark} ${item.title}</li>`;
  }).join("");
  $("coins").textContent = `◉ ${state.quests.coins}`;
  $("level").textContent = `Lv ${levelFor(state.quests.xp)}`;
}
let hudT = 0;
function updateHud(dt) {
  hudT -= dt;
  if (hudT > 0) return;
  hudT = 0.12;
  const target = questTarget();
  $("quest-dist").textContent = target
    ? `◆ ${target.label} · ${Math.round(Math.hypot(target.x - state.player.x, target.y - state.player.y) / 10)} m`
    : "◆ free roam";
  const phases = ["☀ Morning", "☀ Midday", "☀ Afternoon", "🌇 Golden hour", "🌙 Dusk", "🌙 Night"];
  $("clock").textContent = phases[Math.min(phases.length - 1, Math.floor(state.dayT * phases.length))];
  if (state.time > state.toastUntil) $("toast").classList.remove("show");
  // contextual prompt
  let prompt = "";
  if (state.started && !state.mapOpen) {
    if (state.riding) prompt = "<b>F</b> dismount the cinder-cart";
    else if (nearest(SHRINES.filter((s) => !state.litShrines.has(s.id)), 120)) prompt = "<b>E</b> light the shrine lantern ✦";
    else if (nearest(state.carts, 130)) prompt = "<b>F</b> ride the cinder-cart ▣";
    else {
      const npc = nearest(state.npcs, 115);
      if (npc) prompt = `<b>E</b> talk to ${npc.name}`;
    }
  }
  const el = $("prompt");
  el.innerHTML = prompt;
  el.classList.toggle("show", prompt !== "");
}
function mapState() {
  return { player: state.player, questTarget: questTarget(), waypoint: state.waypoint,
    litShrines: state.litShrines, time: state.time };
}

// ---------- drawing the frame ----------
function drawQuestMarker() {
  const target = questTarget();
  if (!target || !state.started) return;
  const { cam } = state;
  const onScreen = target.x > cam.x && target.x < cam.x + cam.w && target.y > cam.y && target.y < cam.y + cam.h;
  if (onScreen) {
    const bob = Math.sin(state.time * 3.2) * 9;
    const beam = ctx.createLinearGradient(target.x, target.y - 260, target.x, target.y);
    beam.addColorStop(0, "rgba(255,205,100,0)");
    beam.addColorStop(1, "rgba(255,205,100,0.4)");
    ctx.fillStyle = beam;
    ctx.fillRect(target.x - 13, target.y - 260, 26, 260);
    ctx.save();
    ctx.translate(target.x, target.y - 128 + bob);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#ffd166"; ctx.strokeStyle = "#7a4d12"; ctx.lineWidth = 3;
    ctx.fillRect(-15, -15, 30, 30); ctx.strokeRect(-15, -15, 30, 30);
    ctx.restore();
    ctx.font = "bold 19px Georgia, serif"; ctx.textAlign = "center";
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(30,20,10,0.8)";
    ctx.strokeText(target.label, target.x, target.y - 162 + bob);
    ctx.fillStyle = "#ffd166";
    ctx.fillText(target.label, target.x, target.y - 162 + bob);
  } else {
    // edge arrow pointing toward the quest
    const cx = cam.x + cam.w / 2, cy = cam.y + cam.h / 2;
    const a = Math.atan2(target.y - cy, target.x - cx);
    const ex = cx + Math.cos(a) * (cam.w / 2 - 74);
    const ey = cy + Math.sin(a) * (cam.h / 2 - 74);
    ctx.save();
    ctx.translate(ex, ey); ctx.rotate(a);
    ctx.fillStyle = "#ffd166"; ctx.strokeStyle = "#7a4d12"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-14, -15); ctx.lineTo(-6, 0); ctx.lineTo(-14, 15);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.font = "bold 16px Georgia, serif"; ctx.textAlign = "center";
    ctx.lineWidth = 4; ctx.strokeStyle = "rgba(30,20,10,0.8)";
    const dist = `${Math.round(Math.hypot(target.x - state.player.x, target.y - state.player.y) / 10)} m`;
    ctx.strokeText(dist, ex, ey + 38);
    ctx.fillStyle = "#ffd166"; ctx.fillText(dist, ex, ey + 38);
  }
}

function drawParticles(dt) {
  state.particles = state.particles.filter((pt) => (pt.life -= dt) > 0);
  for (const pt of state.particles) {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy -= 26 * dt;
    ctx.globalAlpha = Math.min(1, pt.life);
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, 4.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // drifting embers and fireflies around the camera
  ctx.fillStyle = "rgba(255,190,100,0.75)";
  for (let i = 0; i < 26; i++) {
    const seed = i * 173.3;
    const x = state.cam.x + ((seed * 37 + state.time * (12 + i)) % Math.max(1, state.cam.w));
    const y = state.cam.y + ((seed * 91) % Math.max(1, state.cam.h)) + Math.sin(state.time * 1.4 + i) * 16;
    ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(state.time * 1.8 + i * 2.1));
    ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawDayTint() {
  const t = state.dayT;
  let color = null;
  if (t > 0.55 && t <= 0.75) color = `rgba(255,140,60,${(t - 0.55) * 0.55})`;
  else if (t > 0.75) color = `rgba(24,32,74,${Math.min(0.42, (t - 0.75) * 1.5)})`;
  if (color) { ctx.fillStyle = color; ctx.fillRect(0, 0, canvas.width, canvas.height); }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  state.dayT = (state.dayT + dt / 540) % 1;
  if (state.started && !state.mapOpen && !state.helpOpen) {
    updatePlayer(dt);
    updateNpcs(dt);
    updateWildlife(wildlife, dt, state.time, state.player);
    state.birdT -= dt;
    if (state.birdT <= 0) { sounds.bird(); state.birdT = 3 + Math.random() * 6; }
  }
  // camera eases after the player and leans toward the mouse
  const lookX = (state.mouse.x - canvas.width / 2) * 0.08;
  const lookY = (state.mouse.y - canvas.height / 2) * 0.08;
  const tx = state.player.x + lookX - state.cam.w / 2;
  const ty = state.player.y + lookY - state.cam.h / 2;
  state.cam.x += (tx - state.cam.x) * Math.min(1, dt * 5.5);
  state.cam.y += (ty - state.cam.y) * Math.min(1, dt * 5.5);
  state.cam.x = Math.max(-80, Math.min(WORLD.w - state.cam.w + 80, state.cam.x));
  state.cam.y = Math.max(-80, Math.min(WORLD.h - state.cam.h + 80, state.cam.y));

  ctx.save();
  ctx.translate(-Math.round(state.cam.x), -Math.round(state.cam.y));
  drawGround(ctx, state.cam, state.time);
  for (const shard of SHARDS) if (!state.shards.has(shard.id)) drawShard(ctx, shard, state.time);
  for (const shrine of SHRINES) drawShrine(ctx, shrine, state.litShrines.has(shrine.id), state.time);
  drawBuildings(ctx, state.cam, state.time);
  drawWildlife(ctx, wildlife, state.cam, state.time);
  const actors = [
    ...state.carts.map((c) => ({ y: c.y, draw: () => drawCart(ctx, c, state.time, state.riding === c) })),
    ...state.npcs.map((n) => ({ y: n.y, draw: () => drawNpc(ctx, n, state.time) })),
  ];
  if (!state.riding) {
    actors.push({ y: state.player.y, draw: () => drawCharacter(ctx, state.player.x, state.player.y, {
      face: state.player.face, walk: state.player.moving ? state.player.walk : 0, scale: 1.08 }) });
  } else {
    actors.push({ y: state.player.y + 2, draw: () => drawCharacter(ctx, state.player.x, state.player.y - 34, {
      face: Math.cos(state.riding.angle) >= 0 ? 1 : -1, walk: 0, scale: 1.0 }) });
  }
  actors.sort((a, b) => a.y - b.y).forEach((a) => a.draw());
  drawNature(ctx, state.cam, state.time);
  drawQuestMarker();
  drawParticles(dt);
  ctx.restore();
  drawDayTint();
  drawMinimap(minimap, mapState());
  if (state.mapOpen) drawFullMap(fullmap, mapState());
  updateHud(dt);
  requestAnimationFrame(frame);
}

// ---------- screenshot staging (?shot=cover|vehicle|map|coast) ----------
function stageShot(name) {
  const p = state.player;
  state.started = true;
  $("title-screen").hidden = true;
  if (name === "cover") {
    p.x = 1565; p.y = 2705; p.face = 1; p.angle = -0.5;
    state.quests.index = 1; state.quests.completed = ["meet-sella"]; state.quests.coins = 65;
    state.litShrines.add("s-town");
    toast("✦ Town Shrine lit — 1 of 7 lanterns burn. Next: ride the cinder-cart north.", 9999);
  } else if (name === "vehicle") {
    const cart = state.carts[1];
    cart.x = 2700; cart.y = 2180; cart.angle = -0.35;
    p.x = cart.x; p.y = cart.y; p.angle = cart.angle;
    state.riding = cart;
    state.quests.index = 6;
    state.quests.completed = QUESTS.slice(0, 6).map((q) => q.id);
    state.quests.coins = 320; state.quests.xp = 420;
    ["s-town", "s-pine", "s-falls", "s-spire"].forEach((id) => state.litShrines.add(id));
    state.region = REGIONS[2];
    $("region-name").textContent = "Golden Fields";
    $("region-sub").textContent = "wheat as far as the eye can see";
    toast("▣ Riding the harvest road — the windmill turns, the shrine waits. F to dismount.", 9999);
  } else if (name === "map") {
    p.x = 2380; p.y = 2380;
    state.quests.index = 6;
    state.quests.completed = QUESTS.slice(0, 6).map((q) => q.id);
    state.quests.coins = 320; state.quests.xp = 420;
    ["s-town", "s-pine", "s-falls", "s-spire"].forEach((id) => state.litShrines.add(id));
    setMap(true);
  } else if (name === "coast") {
    p.x = 4160; p.y = 1330; p.face = 1; p.angle = -0.4;
    state.quests.index = 7;
    state.quests.completed = QUESTS.slice(0, 7).map((q) => q.id);
    state.quests.coins = 460; state.quests.xp = 560;
    ["s-town", "s-pine", "s-falls", "s-spire", "s-field"].forEach((id) => state.litShrines.add(id));
    state.region = REGIONS[4];
    $("region-name").textContent = "Mistral Coast";
    $("region-sub").textContent = "salt wind and gull cries";
    toast("✦ The Mistral Shrine waits below the lighthouse — press E to light it.", 9999);
  }
  state.cam.x = Math.max(-80, Math.min(WORLD.w - state.cam.w + 80, p.x - state.cam.w / 2));
  state.cam.y = Math.max(-80, Math.min(WORLD.h - state.cam.h + 80, p.y - state.cam.h / 2));
  refreshQuestPanel();
}

const shot = new URLSearchParams(location.search).get("shot");
refreshQuestPanel();
if (shot) stageShot(shot);
window.__emberfall = state;
requestAnimationFrame(frame);
