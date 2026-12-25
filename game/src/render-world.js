// render-world.js — draws the vale itself: six saturated districts, river
// and sea, tan roads, the golden quest route, eight labelled landmarks,
// houses, forest, shrine lanterns, glow shards, people, deer and vehicles.
// Everything is drawn big and high-contrast so a shrunk screenshot still
// reads as an open world at a glance.

import { BRIDGE, DISTRICTS, LAKE, LANDMARKS, RIVER, ROADS, SEA, WORLD } from "./world-data.js";
import { currentQuest } from "./quests.js";

export const VIEW = { w: 1280, h: 720 };

export function cameraFor(state) {
  const p = state.player;
  const lookX = p.x + p.vx * 0.35;
  const lookY = p.y + p.vy * 0.35;
  return {
    x: clamp(lookX - VIEW.w / 2, 0, WORLD.width - VIEW.w),
    y: clamp(lookY - VIEW.h / 2, 0, WORLD.height - VIEW.h),
  };
}

export function drawWorld(ctx, state, cam, now) {
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawDistricts(ctx, cam);
  drawWater(ctx, now);
  drawRoads(ctx);
  drawVegetation(ctx, state, cam);
  drawHouses(ctx, state, cam);
  drawLandmarks(ctx, now);
  drawLanterns(ctx, state, now);
  drawShards(ctx, state, cam, now);
  drawQuestRoute(ctx, state, now);
  drawVehiclesAndPeople(ctx, state, now);
  drawBirds(ctx, state);
  ctx.restore();
  drawDayNightTint(ctx, state);
}

function visible(cam, x, y, pad = 90) {
  return x > cam.x - pad && x < cam.x + VIEW.w + pad && y > cam.y - pad && y < cam.y + VIEW.h + pad;
}

function drawDistricts(ctx, cam) {
  ctx.fillStyle = "#274d2c";
  ctx.fillRect(cam.x - 4, cam.y - 4, VIEW.w + 8, VIEW.h + 8);
  for (const d of DISTRICTS) {
    if (!visible(cam, d.x + d.w / 2, d.y + d.h / 2, 700)) continue;
    roundRect(ctx, d.x, d.y, d.w, d.h, 46);
    ctx.fillStyle = d.ground;
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = d.deep;
    ctx.stroke();
    if (d.id === "fields") drawFieldStripes(ctx, d);
    if (d.id === "town") drawPlazaStones(ctx);
    // District name painted on the land itself, readable from far away.
    drawLabel(ctx, `${d.icon} ${d.name.toUpperCase()}`, d.x + d.w / 2, d.y + 52, 25, "rgba(13,20,43,0.72)", "#ffffff");
  }
}

function drawFieldStripes(ctx, d) {
  ctx.save();
  roundRect(ctx, d.x, d.y, d.w, d.h, 46);
  ctx.clip();
  for (let i = 0; i < 9; i += 1) {
    ctx.fillStyle = i % 2 ? "rgba(255,214,90,0.55)" : "rgba(146,190,64,0.5)";
    ctx.fillRect(d.x, d.y + i * 150, d.w, 76);
  }
  ctx.restore();
}

function drawPlazaStones(ctx) {
  ctx.fillStyle = "#d9c9a3";
  ctx.beginPath();
  ctx.arc(560, 1700, 190, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#b39b6d";
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(560, 1700, 128, 0, Math.PI * 2);
  ctx.stroke();
}

function drawWater(ctx, now) {
  // Sea and lake.
  const seaGrad = ctx.createLinearGradient(SEA.x, SEA.y, SEA.x + SEA.w, SEA.y + SEA.h);
  seaGrad.addColorStop(0, "#1f8fd0");
  seaGrad.addColorStop(1, "#0d5f9e");
  ctx.fillStyle = seaGrad;
  roundRect(ctx, SEA.x, SEA.y, SEA.w, SEA.h, 60);
  ctx.fill();
  ctx.fillStyle = "#35a8dd";
  ctx.beginPath();
  ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  // River ribbon.
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const [width, color] of [[86, "#0d5f9e"], [68, "#1f8fd0"], [30, "#6fd2f2"]]) {
    ctx.beginPath();
    RIVER.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  // Moving sparkle dashes so the water reads as flowing.
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = 5;
  ctx.setLineDash([16, 34]);
  ctx.lineDashOffset = -now / 28;
  ctx.beginPath();
  RIVER.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  ctx.setLineDash([]);
  drawLabel(ctx, "🌊 SILVERTHREAD RIVER — sail it!", 2050, 1180, 21, "rgba(8,60,110,0.8)", "#c9f2ff");
  drawBridge(ctx);
}

function drawBridge(ctx) {
  ctx.save();
  ctx.translate(BRIDGE.x, BRIDGE.y);
  ctx.rotate(BRIDGE.angle);
  ctx.fillStyle = "#9a6a3f";
  ctx.fillRect(-95, -30, 190, 60);
  ctx.fillStyle = "#c08b52";
  for (let x = -88; x < 90; x += 24) ctx.fillRect(x, -30, 15, 60);
  ctx.fillStyle = "#6e4a28";
  ctx.fillRect(-95, -38, 190, 10);
  ctx.fillRect(-95, 28, 190, 10);
  ctx.restore();
  drawLabel(ctx, "Stone Bridge", BRIDGE.x, BRIDGE.y - 66, 19, "rgba(13,20,43,0.75)", "#ffe9a8");
}

function drawRoads(ctx) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const [width, color] of [[58, "#a9824f"], [46, "#e0bd82"]]) {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    for (const road of ROADS) {
      ctx.beginPath();
      road.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
  }
  ctx.strokeStyle = "rgba(255,248,220,0.9)";
  ctx.lineWidth = 5;
  ctx.setLineDash([22, 26]);
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

function drawVegetation(ctx, state, cam) {
  const veg = state.vegetation;
  for (const r of veg.ruins) if (visible(cam, r.x, r.y)) drawRuin(ctx, r);
  for (const r of veg.rocks) if (visible(cam, r.x, r.y)) drawRock(ctx, r);
  for (const f of veg.flowers) if (visible(cam, f.x, f.y, 30)) drawFlower(ctx, f);
  for (const w of veg.wheat) if (visible(cam, w.x, w.y, 30)) drawWheat(ctx, w);
  for (const t of veg.oaks) if (visible(cam, t.x, t.y)) drawOak(ctx, t);
  for (const t of veg.pines) if (visible(cam, t.x, t.y)) drawPine(ctx, t);
}

function drawPine(ctx, t) {
  const s = t.s;
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ellipse(ctx, t.x + 8 * s, t.y + 6 * s, 30 * s, 11 * s);
  ctx.fillStyle = "#6e4a28";
  ctx.fillRect(t.x - 5 * s, t.y - 8 * s, 10 * s, 20 * s);
  const greens = ["#14532d", "#1c6b3a", "#27854a"];
  greens.forEach((g, i) => {
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(t.x, t.y - (86 - i * 24) * s);
    ctx.lineTo(t.x - (40 - i * 8) * s, t.y - (26 - i * 22) * s);
    ctx.lineTo(t.x + (40 - i * 8) * s, t.y - (26 - i * 22) * s);
    ctx.closePath();
    ctx.fill();
  });
}

function drawOak(ctx, t) {
  const s = t.s;
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ellipse(ctx, t.x + 10 * s, t.y + 8 * s, 38 * s, 13 * s);
  ctx.fillStyle = "#7a5230";
  ctx.fillRect(t.x - 6 * s, t.y - 26 * s, 12 * s, 34 * s);
  const blobs = [[0, -62, 42], [-34, -42, 30], [34, -42, 30], [0, -34, 34]];
  blobs.forEach(([dx, dy, r], i) => {
    ctx.fillStyle = ["#2e8b3e", "#3aa34c", "#57b84a", "#2f7d35"][i];
    ctx.beginPath();
    ctx.arc(t.x + dx * s, t.y + dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = "#ffcf4d";
  ctx.beginPath();
  ctx.arc(t.x - 16 * s, t.y - 56 * s, 5 * s, 0, Math.PI * 2);
  ctx.arc(t.x + 20 * s, t.y - 40 * s, 5 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawWheat(ctx, w) {
  ctx.strokeStyle = "#b8860b";
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(w.x + i * 6, w.y);
    ctx.lineTo(w.x + i * 9, w.y - 26 * w.s);
    ctx.stroke();
  }
  ctx.fillStyle = "#ffd94d";
  ctx.beginPath();
  ctx.ellipse(w.x, w.y - 30 * w.s, 7, 11 * w.s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawFlower(ctx, f) {
  ctx.fillStyle = ["#ff5d8f", "#ffffff", "#ffd94d", "#b388ff"][Math.floor(f.hue * 4)];
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(f.x + Math.cos(a) * 6, f.y + Math.sin(a) * 6, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#ff9f1c";
  ctx.beginPath();
  ctx.arc(f.x, f.y, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawRock(ctx, r) {
  ctx.fillStyle = "#7d8590";
  ctx.beginPath();
  ctx.moveTo(r.x - 26 * r.s, r.y + 12 * r.s);
  ctx.lineTo(r.x - 10 * r.s, r.y - 24 * r.s);
  ctx.lineTo(r.x + 16 * r.s, r.y - 16 * r.s);
  ctx.lineTo(r.x + 28 * r.s, r.y + 12 * r.s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#a7b0ba";
  ctx.beginPath();
  ctx.moveTo(r.x - 10 * r.s, r.y - 24 * r.s);
  ctx.lineTo(r.x + 16 * r.s, r.y - 16 * r.s);
  ctx.lineTo(r.x + 2 * r.s, r.y + 4 * r.s);
  ctx.closePath();
  ctx.fill();
}

function drawRuin(ctx, r) {
  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ellipse(ctx, r.x + 8, r.y + 8, 34 * r.s, 11 * r.s);
  ctx.fillStyle = "#cfc4ae";
  ctx.fillRect(r.x - 12 * r.s, r.y - 58 * r.s, 24 * r.s, 62 * r.s);
  ctx.fillStyle = "#a89a7e";
  ctx.fillRect(r.x - 18 * r.s, r.y - 68 * r.s, 36 * r.s, 12 * r.s);
  ctx.fillRect(r.x - 18 * r.s, r.y - 4 * r.s, 36 * r.s, 10 * r.s);
  ctx.strokeStyle = "rgba(90,76,54,0.6)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(r.x - 4 * r.s, r.y - 50 * r.s);
  ctx.lineTo(r.x + 5 * r.s, r.y - 20 * r.s);
  ctx.stroke();
}

function drawHouses(ctx, state, cam) {
  for (const h of state.vegetation.houses) {
    if (!visible(cam, h.x, h.y, 140)) continue;
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ellipse(ctx, h.x + 10, h.y + h.h / 2 + 8, h.w * 0.58, 14);
    ctx.fillStyle = "#fff3d6";
    roundRect(ctx, h.x - h.w / 2, h.y - h.h / 2, h.w, h.h, 8);
    ctx.fill();
    ctx.strokeStyle = "#8a6a44";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = h.roof;
    ctx.beginPath();
    ctx.moveTo(h.x - h.w / 2 - 14, h.y - h.h / 2 + 6);
    ctx.lineTo(h.x, h.y - h.h / 2 - 46);
    ctx.lineTo(h.x + h.w / 2 + 14, h.y - h.h / 2 + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#6e4a28";
    ctx.fillRect(h.x - 11, h.y + 2, 22, h.h / 2 - 2);
    ctx.fillStyle = "#ffe27a";
    ctx.fillRect(h.x - h.w / 2 + 12, h.y - 12, 18, 18);
    ctx.fillRect(h.x + h.w / 2 - 30, h.y - 12, 18, 18);
    ctx.strokeStyle = "#8a6a44";
    ctx.lineWidth = 3;
    ctx.strokeRect(h.x - h.w / 2 + 12, h.y - 12, 18, 18);
    ctx.strokeRect(h.x + h.w / 2 - 30, h.y - 12, 18, 18);
  }
}

function drawLandmarks(ctx, now) {
  for (const lm of LANDMARKS) {
    if (lm.kind === "fountain") drawFountain(ctx, lm, now);
    if (lm.kind === "market") drawMarket(ctx, lm);
    if (lm.kind === "falls") drawFalls(ctx, lm, now);
    if (lm.kind === "arch") drawArch(ctx, lm);
    if (lm.kind === "tower") drawTower(ctx, lm, now);
    if (lm.kind === "windmill") drawWindmill(ctx, lm, now);
    if (lm.kind === "lighthouse") drawLighthouse(ctx, lm, now);
    if (lm.kind === "shrine") drawShrine(ctx, lm, now);
    drawLabel(ctx, `★ ${lm.name}`, lm.x, lm.y - 118, 21, "rgba(13,20,43,0.82)", "#ffd94d");
  }
}

function drawFountain(ctx, lm, now) {
  ctx.fillStyle = "#1f8fd0";
  ctx.beginPath(); ctx.arc(lm.x, lm.y, 62, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#e8e2d0"; ctx.lineWidth = 12; ctx.stroke();
  ctx.fillStyle = "#6fd2f2";
  ctx.beginPath(); ctx.arc(lm.x, lm.y, 38, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8e2d0";
  ctx.fillRect(lm.x - 8, lm.y - 58, 16, 58);
  ctx.fillStyle = "#ffd94d";
  ctx.beginPath(); ctx.arc(lm.x, lm.y - 68, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + Math.sin(now / 500) * 0.2;
    ctx.beginPath();
    ctx.moveTo(lm.x, lm.y - 62);
    ctx.quadraticCurveTo(lm.x + Math.cos(a) * 44, lm.y - 84, lm.x + Math.cos(a) * 56, lm.y - 6);
    ctx.stroke();
  }
}

function drawMarket(ctx, lm) {
  const colors = ["#c2452d", "#2f6fb2", "#d97b29"];
  colors.forEach((c, i) => {
    const x = lm.x - 110 + i * 110;
    ctx.fillStyle = "#8a5a33";
    ctx.fillRect(x - 46, lm.y - 6, 92, 44);
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x - 58, lm.y - 4);
    ctx.lineTo(x, lm.y - 58);
    ctx.lineTo(x + 58, lm.y - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath();
    ctx.moveTo(x - 20, lm.y - 34);
    ctx.lineTo(x, lm.y - 58);
    ctx.lineTo(x + 20, lm.y - 34);
    ctx.lineTo(x + 8, lm.y - 4);
    ctx.lineTo(x - 8, lm.y - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffd94d";
    ctx.beginPath(); ctx.arc(x - 24, lm.y + 16, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ff5d8f";
    ctx.beginPath(); ctx.arc(x + 18, lm.y + 16, 10, 0, Math.PI * 2); ctx.fill();
  });
}

function drawFalls(ctx, lm, now) {
  ctx.fillStyle = "#7d8590";
  ctx.beginPath();
  ctx.moveTo(lm.x - 130, lm.y + 90);
  ctx.lineTo(lm.x - 70, lm.y - 130);
  ctx.lineTo(lm.x + 80, lm.y - 130);
  ctx.lineTo(lm.x + 140, lm.y + 90);
  ctx.closePath();
  ctx.fill();
  const grad = ctx.createLinearGradient(lm.x, lm.y - 130, lm.x, lm.y + 110);
  grad.addColorStop(0, "#bdf0ff");
  grad.addColorStop(1, "#1f8fd0");
  ctx.fillStyle = grad;
  ctx.fillRect(lm.x - 34, lm.y - 130, 68, 230);
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 5;
  ctx.setLineDash([18, 22]);
  ctx.lineDashOffset = -now / 16;
  for (const dx of [-20, 0, 20]) {
    ctx.beginPath();
    ctx.moveTo(lm.x + dx, lm.y - 128);
    ctx.lineTo(lm.x + dx, lm.y + 96);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ellipse(ctx, lm.x, lm.y + 106, 84, 20);
}

function drawArch(ctx, lm) {
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ellipse(ctx, lm.x + 12, lm.y + 66, 130, 20);
  ctx.fillStyle = "#cfc4ae";
  ctx.fillRect(lm.x - 112, lm.y - 70, 44, 136);
  ctx.fillRect(lm.x + 68, lm.y - 70, 44, 136);
  ctx.beginPath();
  ctx.arc(lm.x, lm.y - 66, 112, Math.PI, 0);
  ctx.lineTo(lm.x + 68, lm.y - 66);
  ctx.arc(lm.x, lm.y - 66, 68, 0, Math.PI, true);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#8a7a5c";
  ctx.lineWidth = 5;
  ctx.strokeRect(lm.x - 112, lm.y - 70, 44, 136);
  ctx.strokeRect(lm.x + 68, lm.y - 70, 44, 136);
  ctx.fillStyle = "#ff9f1c";
  ctx.beginPath(); ctx.arc(lm.x, lm.y - 168, 14, 0, Math.PI * 2); ctx.fill();
}

function drawTower(ctx, lm, now) {
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ellipse(ctx, lm.x + 14, lm.y + 74, 86, 16);
  ctx.fillStyle = "#e8e2d0";
  ctx.beginPath();
  ctx.moveTo(lm.x - 52, lm.y + 72);
  ctx.lineTo(lm.x - 34, lm.y - 150);
  ctx.lineTo(lm.x + 34, lm.y - 150);
  ctx.lineTo(lm.x + 52, lm.y + 72);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#8a7a5c"; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = "#c2452d";
  ctx.beginPath();
  ctx.moveTo(lm.x - 56, lm.y - 148);
  ctx.lineTo(lm.x, lm.y - 226);
  ctx.lineTo(lm.x + 56, lm.y - 148);
  ctx.closePath();
  ctx.fill();
  const glow = 0.65 + Math.sin(now / 420) * 0.35;
  ctx.fillStyle = `rgba(255,217,77,${glow})`;
  ctx.beginPath(); ctx.arc(lm.x, lm.y - 118, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5b4326";
  ctx.fillRect(lm.x - 14, lm.y + 26, 28, 46);
  ctx.fillStyle = "#2f6fb2";
  ctx.fillRect(lm.x - 12, lm.y - 70, 24, 30);
  ctx.fillRect(lm.x - 12, lm.y - 16, 24, 30);
}

function drawWindmill(ctx, lm, now) {
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ellipse(ctx, lm.x + 12, lm.y + 76, 80, 15);
  ctx.fillStyle = "#fff3d6";
  ctx.beginPath();
  ctx.moveTo(lm.x - 50, lm.y + 74);
  ctx.lineTo(lm.x - 30, lm.y - 96);
  ctx.lineTo(lm.x + 30, lm.y - 96);
  ctx.lineTo(lm.x + 50, lm.y + 74);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#8a6a44"; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = "#7a4fb0";
  ctx.beginPath();
  ctx.moveTo(lm.x - 44, lm.y - 94);
  ctx.lineTo(lm.x, lm.y - 146);
  ctx.lineTo(lm.x + 44, lm.y - 94);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.translate(lm.x, lm.y - 108);
  ctx.rotate(now / 1400);
  for (let i = 0; i < 4; i += 1) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#8a6a44";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(16, -104);
    ctx.lineTo(44, -104);
    ctx.lineTo(18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = "#ffd94d";
  ctx.beginPath(); ctx.arc(lm.x, lm.y - 108, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#6e4a28";
  ctx.fillRect(lm.x - 13, lm.y + 30, 26, 44);
}

function drawLighthouse(ctx, lm, now) {
  // Rotating beam first, under the tower.
  const a = now / 2600;
  const beam = ctx.createLinearGradient(lm.x, lm.y - 150, lm.x + Math.cos(a) * 420, lm.y - 150 + Math.sin(a) * 160);
  beam.addColorStop(0, "rgba(255,240,160,0.55)");
  beam.addColorStop(1, "rgba(255,240,160,0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(lm.x, lm.y - 150);
  ctx.lineTo(lm.x + Math.cos(a - 0.13) * 430, lm.y - 150 + Math.sin(a - 0.13) * 430);
  ctx.lineTo(lm.x + Math.cos(a + 0.13) * 430, lm.y - 150 + Math.sin(a + 0.13) * 430);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ellipse(ctx, lm.x + 12, lm.y + 72, 72, 14);
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = i % 2 ? "#ffffff" : "#d63a2f";
    const wTop = 30 - i * 2;
    const wBot = 38 - i * 2;
    const yTop = lm.y + 70 - (i + 1) * 46;
    ctx.beginPath();
    ctx.moveTo(lm.x - wBot, yTop + 46);
    ctx.lineTo(lm.x - wTop, yTop);
    ctx.lineTo(lm.x + wTop, yTop);
    ctx.lineTo(lm.x + wBot, yTop + 46);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#26324f";
  ctx.fillRect(lm.x - 30, lm.y - 188, 60, 30);
  ctx.fillStyle = "#ffe27a";
  ctx.beginPath(); ctx.arc(lm.x, lm.y - 172, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#26324f";
  ctx.beginPath();
  ctx.moveTo(lm.x - 38, lm.y - 188);
  ctx.lineTo(lm.x, lm.y - 226);
  ctx.lineTo(lm.x + 38, lm.y - 188);
  ctx.closePath();
  ctx.fill();
}

function drawShrine(ctx, lm, now) {
  ctx.fillStyle = "#8d7d68";
  ellipse(ctx, lm.x, lm.y + 44, 104, 26);
  ctx.fillStyle = "#cfc4ae";
  for (const dx of [-72, -36, 36, 72]) ctx.fillRect(lm.x + dx - 10, lm.y - 66, 20, 104);
  ctx.fillStyle = "#b03a5b";
  ctx.beginPath();
  ctx.moveTo(lm.x - 108, lm.y - 62);
  ctx.lineTo(lm.x, lm.y - 126);
  ctx.lineTo(lm.x + 108, lm.y - 62);
  ctx.closePath();
  ctx.fill();
  const pulse = 16 + Math.sin(now / 380) * 4;
  const glow = ctx.createRadialGradient(lm.x, lm.y - 18, 4, lm.x, lm.y - 18, 86);
  glow.addColorStop(0, "rgba(255,190,70,0.95)");
  glow.addColorStop(1, "rgba(255,140,40,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(lm.x, lm.y - 18, 86, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffb703";
  ctx.beginPath(); ctx.arc(lm.x, lm.y - 18, pulse, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff3d6";
  ctx.beginPath(); ctx.arc(lm.x, lm.y - 18, pulse * 0.45, 0, Math.PI * 2); ctx.fill();
}

function drawLanterns(ctx, state, now) {
  for (const lantern of state.lanterns) {
    const lit = lantern.lit;
    ctx.fillStyle = "#3b2d20";
    ctx.fillRect(lantern.x - 5, lantern.y - 52, 10, 58);
    ctx.fillRect(lantern.x - 20, lantern.y - 58, 40, 8);
    if (lit) {
      const glow = ctx.createRadialGradient(lantern.x, lantern.y - 38, 4, lantern.x, lantern.y - 38, 92);
      glow.addColorStop(0, "rgba(255,205,80,0.9)");
      glow.addColorStop(1, "rgba(255,160,40,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(lantern.x, lantern.y - 38, 92, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = lit ? "#ffd94d" : "#5a6472";
    roundRect(ctx, lantern.x - 15, lantern.y - 52, 30, 36, 7);
    ctx.fill();
    ctx.strokeStyle = "#26324f";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = lit ? "#fff7cc" : "#39424f";
    ctx.beginPath();
    ctx.arc(lantern.x, lantern.y - 34, 8 + (lit ? Math.sin(now / 300) * 1.6 : 0), 0, Math.PI * 2);
    ctx.fill();
    drawLabel(ctx, lit ? `🔥 ${lantern.name} LIT` : `○ ${lantern.name}`, lantern.x, lantern.y - 82, 18,
      lit ? "rgba(120,62,0,0.85)" : "rgba(13,20,43,0.78)", lit ? "#ffe9a8" : "#c7d2e0");
  }
}

function drawShards(ctx, state, cam, now) {
  for (const shard of state.shardsOnGround) {
    if (shard.taken || !visible(cam, shard.x, shard.y, 60)) continue;
    const bob = Math.sin(now / 360 + shard.id) * 6;
    const glow = ctx.createRadialGradient(shard.x, shard.y + bob, 2, shard.x, shard.y + bob, 40);
    glow.addColorStop(0, "rgba(110,240,255,0.85)");
    glow.addColorStop(1, "rgba(110,240,255,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(shard.x, shard.y + bob, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#54e0ff";
    ctx.strokeStyle = "#e8fbff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(shard.x, shard.y - 24 + bob);
    ctx.lineTo(shard.x + 14, shard.y + bob);
    ctx.lineTo(shard.x, shard.y + 24 + bob);
    ctx.lineTo(shard.x - 14, shard.y + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

function drawQuestRoute(ctx, state, now) {
  const quest = currentQuest(state);
  const target = state.waypoint || (quest && { x: quest.x, y: quest.y });
  if (!target) return;
  const p = state.player;
  ctx.strokeStyle = "rgba(255,170,0,0.95)";
  ctx.lineWidth = 9;
  ctx.setLineDash([26, 20]);
  ctx.lineDashOffset = -now / 30;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - 10);
  ctx.lineTo(target.x, target.y - 10);
  ctx.stroke();
  ctx.setLineDash([]);
  const pulse = 34 + Math.sin(now / 280) * 8;
  ctx.strokeStyle = "#ffd94d";
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(target.x, target.y - 10, pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#ffd94d";
  ctx.beginPath();
  ctx.moveTo(target.x, target.y - 118);
  ctx.lineTo(target.x + 17, target.y - 86);
  ctx.lineTo(target.x - 17, target.y - 86);
  ctx.closePath();
  ctx.fill();
  const dist = Math.round(Math.hypot(target.x - p.x, target.y - p.y) / 10);
  drawLabel(ctx, `◆ QUEST ${dist}m`, target.x, target.y - 142, 22, "rgba(120,62,0,0.92)", "#ffffff");
}

function drawVehiclesAndPeople(ctx, state, now) {
  for (const deer of state.wildlife.deer) drawDeer(ctx, deer);
  for (const vehicle of Object.values(state.vehicles)) {
    if (state.player.mode !== vehicle.kind) drawVehicle(ctx, vehicle, false);
  }
  for (const npc of state.npcs) drawPerson(ctx, npc.x, npc.y, npc.color, npc.phase, `${npc.name} · ${npc.role}`, false);
  const p = state.player;
  if (p.mode !== "foot") drawVehicle(ctx, state.vehicles[p.mode], true);
  drawPerson(ctx, p.x, p.y - (p.mode === "foot" ? 0 : 26), "#0e7c86", p.walkPhase, `YOU · Lv ${state.level}`, true, p.facing);
  // Lantern light the player carries, bigger with the Bright Lantern upgrade.
  const radius = state.upgrades.lantern ? 210 : 130;
  const glow = ctx.createRadialGradient(p.x, p.y - 30, 6, p.x, p.y - 30, radius);
  glow.addColorStop(0, "rgba(255,214,110,0.5)");
  glow.addColorStop(1, "rgba(255,180,60,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(p.x, p.y - 30, radius, 0, Math.PI * 2); ctx.fill();
}

function drawPerson(ctx, x, y, color, phase, label, isPlayer, facing = 1) {
  const step = Math.sin(phase) * 9;
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ellipse(ctx, x, y + 30, isPlayer ? 30 : 24, 9);
  ctx.strokeStyle = "#2b2b3a";
  ctx.lineWidth = isPlayer ? 11 : 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y + 8);
  ctx.lineTo(x + step, y + 30);
  ctx.moveTo(x, y + 8);
  ctx.lineTo(x - step, y + 30);
  ctx.stroke();
  // Cloak / coat.
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - (isPlayer ? 24 : 19), y + 16);
  ctx.quadraticCurveTo(x, y - 34, x + (isPlayer ? 24 : 19), y + 16);
  ctx.quadraticCurveTo(x, y + 26, x - (isPlayer ? 24 : 19), y + 16);
  ctx.fill();
  ctx.strokeStyle = "rgba(13,20,43,0.65)";
  ctx.lineWidth = 3;
  ctx.stroke();
  // Arms.
  ctx.strokeStyle = color;
  ctx.lineWidth = isPlayer ? 10 : 8;
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 14);
  ctx.lineTo(x - 24 - step * 0.6, y + 8);
  ctx.moveTo(x + 14, y - 14);
  ctx.lineTo(x + 24 + step * 0.6, y + 8);
  ctx.stroke();
  // Head, hair, scarf.
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(x, y - 34, isPlayer ? 17 : 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = isPlayer ? "#26324f" : "#4a3220";
  ctx.beginPath(); ctx.arc(x, y - 40, isPlayer ? 17 : 14, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = isPlayer ? "#ff7b1c" : "#ffd94d";
  roundRect(ctx, x - 15, y - 24, 30, 9, 4);
  ctx.fill();
  if (isPlayer) {
    // Held lantern in the facing hand.
    const lx = x + facing * 34;
    ctx.strokeStyle = "#26324f";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + facing * 22, y + 2); ctx.lineTo(lx, y + 10); ctx.stroke();
    ctx.fillStyle = "#ffd94d";
    roundRect(ctx, lx - 10, y + 8, 20, 24, 5);
    ctx.fill();
    ctx.strokeRect(lx - 10, y + 8, 20, 24);
  }
  drawLabel(ctx, label, x, y - (isPlayer ? 72 : 62), isPlayer ? 20 : 16,
    isPlayer ? "rgba(180,83,0,0.94)" : "rgba(13,20,43,0.78)", "#ffffff");
}

function drawVehicle(ctx, vehicle, occupied) {
  ctx.save();
  ctx.translate(vehicle.x, vehicle.y);
  ctx.rotate(vehicle.angle);
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ellipse(ctx, 4, 26, 66, 15);
  if (vehicle.kind === "cart") {
    ctx.fillStyle = "#8a5a33";
    roundRect(ctx, -58, -30, 116, 56, 12);
    ctx.fill();
    ctx.strokeStyle = "#5b3a1e";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = "#c2452d";
    ctx.beginPath();
    ctx.arc(-6, -26, 44, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath();
    ctx.arc(-6, -26, 44, Math.PI * 1.32, Math.PI * 1.68);
    ctx.lineTo(-6, -26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffd94d";
    ctx.beginPath(); ctx.arc(52, -8, 11, 0, Math.PI * 2); ctx.fill();
    for (const [wx, wy] of [[-38, 30], [38, 30]]) {
      ctx.fillStyle = "#3b2d20";
      ctx.beginPath(); ctx.arc(wx, wy, 19, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#d9c9a3";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(wx - 15, wy); ctx.lineTo(wx + 15, wy);
      ctx.moveTo(wx, wy - 15); ctx.lineTo(wx, wy + 15);
      ctx.stroke();
    }
    // Cinder glow at the back.
    ctx.fillStyle = "rgba(255,123,28,0.85)";
    ctx.beginPath(); ctx.arc(-62, 0, 13, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = "#7a4a26";
    ctx.beginPath();
    ctx.moveTo(-72, -22);
    ctx.lineTo(58, -26);
    ctx.lineTo(84, 0);
    ctx.lineTo(58, 26);
    ctx.lineTo(-72, 22);
    ctx.quadraticCurveTo(-88, 0, -72, -22);
    ctx.fill();
    ctx.strokeStyle = "#4e2f16";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = "#a9713f";
    roundRect(ctx, -56, -17, 104, 34, 8);
    ctx.fill();
    ctx.strokeStyle = "#4e2f16";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(-2, -96); ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(2, -94);
    ctx.lineTo(58, -12);
    ctx.lineTo(2, -12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#b8c4d4";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#d63a2f";
    ctx.beginPath();
    ctx.moveTo(-2, -96);
    ctx.lineTo(-34, -84);
    ctx.lineTo(-2, -74);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-76, 14);
    ctx.quadraticCurveTo(-118, 24, -150, 8);
    ctx.stroke();
  }
  ctx.restore();
  drawLabel(ctx, occupied ? `▶ ${vehicle.name} — YOU ARE RIDING` : `${vehicle.kind === "cart" ? "🛒" : "⛵"} ${vehicle.name} · F to ride`,
    vehicle.x, vehicle.y + (occupied ? 86 : -92), 19, occupied ? "rgba(180,83,0,0.94)" : "rgba(13,20,43,0.82)", "#ffffff");
}

function drawDeer(ctx, deer) {
  const bounce = Math.abs(Math.sin(deer.phase)) * 8;
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ellipse(ctx, deer.x, deer.y + 18, 30, 8);
  ctx.fillStyle = "#a9713f";
  ellipse(ctx, deer.x, deer.y - bounce, 32, 19);
  ctx.beginPath(); ctx.arc(deer.x + 32, deer.y - 18 - bounce, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#6e4a28";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  for (const dx of [-20, -8, 14, 24]) {
    ctx.beginPath();
    ctx.moveTo(deer.x + dx, deer.y + 10 - bounce);
    ctx.lineTo(deer.x + dx + Math.sin(deer.phase + dx) * 7, deer.y + 26);
    ctx.stroke();
  }
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(deer.x + 28, deer.y - 28 - bounce);
  ctx.lineTo(deer.x + 20, deer.y - 48 - bounce);
  ctx.moveTo(deer.x + 36, deer.y - 28 - bounce);
  ctx.lineTo(deer.x + 44, deer.y - 48 - bounce);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(deer.x - 6, deer.y - 6 - bounce, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(deer.x + 10, deer.y + 2 - bounce, 4, 0, Math.PI * 2); ctx.fill();
}

function drawBirds(ctx, state) {
  ctx.strokeStyle = "rgba(20,30,55,0.85)";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  for (const bird of state.wildlife.birds) {
    const flap = Math.sin(bird.phase) * 8;
    ctx.beginPath();
    ctx.moveTo(bird.x - 16, bird.y - flap);
    ctx.quadraticCurveTo(bird.x, bird.y + 6, bird.x + 16, bird.y - flap);
    ctx.stroke();
  }
}

// Dusk and night tint: the vale darkens, lanterns take over.
export function darknessAt(clock) {
  if (clock >= 7 && clock <= 17.5) return 0;
  if (clock > 17.5 && clock < 20) return (clock - 17.5) / 2.5;
  if (clock >= 20 || clock < 5) return 1;
  return 1 - (clock - 5) / 2;
}

function drawDayNightTint(ctx, state) {
  const dark = darknessAt(state.clock);
  if (dark <= 0.02) {
    // Warm morning wash.
    ctx.fillStyle = "rgba(255,190,90,0.08)";
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    return;
  }
  ctx.fillStyle = `rgba(10,16,60,${0.44 * dark})`;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  if (dark > 0.55) {
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    for (let i = 0; i < 70; i += 1) {
      const x = (i * 173) % VIEW.w;
      const y = (i * 97) % 300;
      ctx.fillRect(x, y, 3, 3);
    }
    ctx.fillStyle = "#f5f0d8";
    ctx.beginPath(); ctx.arc(1150, 84, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(10,16,52,${0.9 * dark})`;
    ctx.beginPath(); ctx.arc(1166, 74, 26, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawLabel(ctx, text, x, y, size, bg, fg) {
  ctx.font = `800 ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = bg;
  roundRect(ctx, x - w / 2, y - size * 0.78, w, size * 1.5, size * 0.55);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 1);
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}
