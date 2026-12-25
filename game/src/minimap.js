// minimap.js — the corner minimap and the full labelled map (M).
// Both are drawn from the same world-data as the world itself, with every
// district, landmark, lantern, shard and the quest route marked.

import { DISTRICTS, LANDMARKS, RIVER, ROADS, SEA, WORLD } from "./world-data.js";
import { QUEST_CHAIN, currentQuest } from "./quests.js";
import { VIEW, roundRect } from "./render-world.js";

function drawMapBase(ctx, x, y, w, h, labels) {
  const sx = w / WORLD.width;
  const sy = h / WORLD.height;
  const px = (wx) => x + wx * sx;
  const py = (wy) => y + wy * sy;
  ctx.fillStyle = "#274d2c";
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  for (const d of DISTRICTS) {
    ctx.fillStyle = d.ground;
    roundRect(ctx, px(d.x), py(d.y), d.w * sx, d.h * sy, 10);
    ctx.fill();
    ctx.strokeStyle = d.deep;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Sea, river, roads.
  ctx.fillStyle = "#1f8fd0";
  roundRect(ctx, px(SEA.x), py(SEA.y), SEA.w * sx, SEA.h * sy, 12);
  ctx.fill();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#35a8dd";
  ctx.lineWidth = Math.max(4, 54 * sx);
  ctx.beginPath();
  RIVER.forEach(([wx, wy], i) => (i ? ctx.lineTo(px(wx), py(wy)) : ctx.moveTo(px(wx), py(wy))));
  ctx.stroke();
  ctx.strokeStyle = "#e0bd82";
  ctx.lineWidth = Math.max(3, 34 * sx);
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([wx, wy], i) => (i ? ctx.lineTo(px(wx), py(wy)) : ctx.moveTo(px(wx), py(wy))));
    ctx.stroke();
  }
  if (labels) drawDistrictLabels(ctx, px, py, labels);
  return { px, py, sx, sy };
}

// District names on cream pills, drawn over roads and river so no
// route line ever strikes through a name.
function drawDistrictLabels(ctx, px, py, size) {
  const anchors = {
    pinewood: [0.5, 64], ruins: [0.5, 64], sunspire: [0.5, 64],
    town: [0.5, -64], fields: [0.5, -64], coast: [0.66, 64],
  };
  for (const d of DISTRICTS) {
    const [fx, dy] = anchors[d.id];
    const ly = dy > 0 ? py(d.y + dy) : py(d.y + d.h + dy);
    const label = `${d.icon} ${d.name.toUpperCase()}`;
    ctx.font = `900 ${size}px "Trebuchet MS", sans-serif`;
    const lw = ctx.measureText(label).width + 20;
    ctx.fillStyle = "rgba(255,248,220,0.92)";
    roundRect(ctx, px(d.x + d.w * fx) - lw / 2, ly - 17, lw, 34, 9);
    ctx.fill();
    ctx.fillStyle = "rgba(13,20,43,0.92)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, px(d.x + d.w * fx), ly + 1);
  }
}

function drawMapMarkers(ctx, state, proj, big, now) {
  const { px, py } = proj;
  // Uncollected shards as cyan diamonds.
  ctx.fillStyle = "#54e0ff";
  for (const shard of state.shardsOnGround) {
    if (shard.taken) continue;
    const r = big ? 6 : 3.5;
    ctx.beginPath();
    ctx.moveTo(px(shard.x), py(shard.y) - r);
    ctx.lineTo(px(shard.x) + r, py(shard.y));
    ctx.lineTo(px(shard.x), py(shard.y) + r);
    ctx.lineTo(px(shard.x) - r, py(shard.y));
    ctx.closePath();
    ctx.fill();
  }
  // Lanterns: gold when lit, grey when dark.
  for (const lantern of state.lanterns) {
    ctx.fillStyle = lantern.lit ? "#ffd94d" : "#8b95a5";
    ctx.strokeStyle = "#26324f";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px(lantern.x), py(lantern.y), big ? 10 : 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#26324f";
    ctx.font = `900 ${big ? 13 : 9}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(lantern.lit ? "🔥" : "○", px(lantern.x), py(lantern.y) + 1);
  }
  // Landmarks as gold stars with names on the big map.
  for (const lm of LANDMARKS) {
    drawStar(ctx, px(lm.x), py(lm.y), big ? 13 : 8, "#ffd94d");
    if (big) {
      ctx.font = `800 17px "Trebuchet MS", sans-serif`;
      const w = ctx.measureText(lm.name).width + 16;
      ctx.fillStyle = "rgba(13,20,43,0.85)";
      roundRect(ctx, px(lm.x) - w / 2, py(lm.y) - 38, w, 26, 8);
      ctx.fill();
      ctx.fillStyle = "#ffe9a8";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(lm.name, px(lm.x), py(lm.y) - 24);
    }
  }
  // Vehicles.
  for (const vehicle of Object.values(state.vehicles)) {
    ctx.font = `${big ? 26 : 17}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(vehicle.kind === "cart" ? "🛒" : "⛵", px(vehicle.x), py(vehicle.y));
  }
  // Golden quest route + pulsing target.
  const quest = currentQuest(state);
  const target = state.waypoint || (quest && { x: quest.x, y: quest.y });
  if (target) {
    ctx.strokeStyle = "#ffaa00";
    ctx.lineWidth = big ? 6 : 4;
    ctx.setLineDash([12, 9]);
    ctx.lineDashOffset = -now / 40;
    ctx.beginPath();
    ctx.moveTo(px(state.player.x), py(state.player.y));
    ctx.lineTo(px(target.x), py(target.y));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "#ffd94d";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(px(target.x), py(target.y), (big ? 20 : 13) + Math.sin(now / 280) * 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  // The player: a white-ringed orange dot that cannot be missed.
  const p = state.player;
  ctx.fillStyle = "#ff7b1c";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = big ? 5 : 4;
  ctx.beginPath();
  ctx.arc(px(p.x), py(p.y), big ? 13 : 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (big) {
    ctx.font = `900 18px "Trebuchet MS", sans-serif`;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "rgba(13,20,43,0.9)";
    ctx.lineWidth = 5;
    ctx.textAlign = "center";
    ctx.strokeText("YOU ARE HERE", px(p.x), py(p.y) - 30);
    ctx.fillText("YOU ARE HERE", px(p.x), py(p.y) - 30);
  }
}

function drawStar(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.strokeStyle = "#8a5a00";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const vx = x + Math.cos(a) * rad;
    const vy = y + Math.sin(a) * rad;
    if (i) ctx.lineTo(vx, vy); else ctx.moveTo(vx, vy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

// Corner minimap: whole vale at a glance, framed in gold, labelled.
export function drawMinimap(ctx, state, now) {
  const w = 264;
  const h = 190;
  const x = VIEW.w - w - 16;
  const y = VIEW.h - h - 124;
  ctx.fillStyle = "rgba(13,20,43,0.92)";
  roundRect(ctx, x - 8, y - 34, w + 16, h + 44, 16);
  ctx.fill();
  ctx.strokeStyle = "#ffd94d";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#ffd94d";
  ctx.font = `900 19px "Trebuchet MS", sans-serif`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("🗺 VALE MAP · M = full map", x, y - 17);
  const proj = drawMapBase(ctx, x, y, w, h, 0);
  drawMapMarkers(ctx, state, proj, false, now);
  ctx.strokeStyle = "#ffd94d";
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
}

// Full map overlay: the screenshot that proves the world is one connected
// place — 6 named districts, 8 landmarks, route, legend and progress.
export function drawFullMap(ctx, state, now) {
  ctx.fillStyle = "rgba(8,12,30,0.9)";
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const x = 56;
  const y = 64;
  const w = 880;
  const h = 590;
  ctx.fillStyle = "#10182e";
  roundRect(ctx, x - 14, y - 52, w + 28, h + 74, 20);
  ctx.fill();
  ctx.strokeStyle = "#ffd94d";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#ffd94d";
  ctx.font = `900 30px "Trebuchet MS", sans-serif`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("🗺 EMBERFALL VALE — 6 districts · 8 landmarks · 7 lanterns", x, y - 27);
  const proj = drawMapBase(ctx, x, y, w, h, 20);
  drawMapMarkers(ctx, state, proj, true, now);
  ctx.strokeStyle = "#ffd94d";
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  drawMapSidePanel(ctx, state, x + w + 36, y - 40);
}

function drawMapSidePanel(ctx, state, x, y) {
  const w = 286;
  ctx.fillStyle = "rgba(13,20,43,0.95)";
  roundRect(ctx, x, y, w, 640, 18);
  ctx.fill();
  ctx.strokeStyle = "#ffd94d";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  let cy = y + 32;
  const line = (text, size, color, bold = true) => {
    ctx.font = `${bold ? 900 : 700} ${size}px "Trebuchet MS", sans-serif`;
    ctx.fillStyle = color;
    ctx.fillText(text, x + 18, cy);
    cy += size + 10;
  };
  line("YOUR JOURNEY", 24, "#ffd94d");
  line(`◆ Glow shards   ${state.shards} / 24`, 20, "#7deeff");
  line(`🔥 Lanterns lit  ${state.lanterns.filter((l) => l.lit).length} / 7`, 20, "#ffb703");
  line(`📜 Quests done   ${state.questIndex} / 9`, 20, "#a7f3a0");
  line(`⭐ Level ${state.level} · XP ${state.xp}`, 20, "#ffffff");
  cy += 6;
  line("QUEST CHAIN — 9 quests", 21, "#ffd94d");
  QUEST_CHAIN.forEach((quest, i) => {
    const mark = i < state.questIndex ? "✔" : i === state.questIndex ? "▶" : "○";
    const color = i < state.questIndex ? "#7fbf7f" : i === state.questIndex ? "#ffe27a" : "#9fb2cc";
    line(`${mark} ${i + 1}. ${shortQuestTitle(quest.title)}`, 15.5, color, i === state.questIndex);
  });
  cy += 6;
  line("LEGEND", 21, "#ffd94d");
  line("★ landmark  ◆ shard  🔥 lantern lit", 15.5, "#ffffff", false);
  line("🛒 cart  ⛵ boat  ━ golden route", 15.5, "#ffffff", false);
  cy += 4;
  line("Click map = waypoint · M = close", 15.5, "#7deeff");
}

function shortQuestTitle(title) {
  return title
    .replace("Speak with ", "Talk to ")
    .replace("Ride the cart to ", "Cart to ")
    .replace("Sail the river to ", "Sail to ")
    .replace("Climb to ", "Climb ")
    .replace("Relight the ", "Relight ")
    .replace(" Lantern", " lantern");
}

// Convert a click on the full map into world coordinates (for waypoints).
export function fullMapClickToWorld(mx, my) {
  const x = 56;
  const y = 64;
  const w = 880;
  const h = 590;
  if (mx < x || mx > x + w || my < y || my > y + h) return null;
  return { x: ((mx - x) / w) * WORLD.width, y: ((my - y) / h) * WORLD.height };
}
