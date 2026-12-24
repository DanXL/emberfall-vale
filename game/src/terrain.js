// Emberfall Vale — painting the land: region washes, river, roads, buildings and landmarks.
// Drawn fresh each frame from world-data, culled to the camera, so the map always matches the world.
import { WORLD, REGIONS, ROADS, RIVER, LAKE, LANDMARKS, HOUSES, TREES, PINES, ROCKS, FLOWERS } from "./world-data.js";

function visible(cam, x, y, pad = 220) {
  return x > cam.x - pad && x < cam.x + cam.w + pad && y > cam.y - pad && y < cam.y + cam.h + pad;
}

export function drawGround(ctx, cam, time) {
  ctx.fillStyle = "#6d9c4e";
  ctx.fillRect(cam.x - 60, cam.y - 60, cam.w + 120, cam.h + 120);
  for (const r of REGIONS) {
    const g = ctx.createRadialGradient(r.x, r.y, r.r * 0.15, r.x, r.y, r.r * 1.25);
    g.addColorStop(0, r.ground);
    g.addColorStop(1, "rgba(109,156,78,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r * 1.25, 0, Math.PI * 2); ctx.fill();
  }
  drawFieldRows(ctx, cam);
  drawLakeAndRiver(ctx, cam, time);
  drawRoads(ctx, cam);
  drawFlowers(ctx, cam);
  drawWorldEdge(ctx);
}

function drawFieldRows(ctx, cam) {
  ctx.save();
  ctx.strokeStyle = "rgba(146,110,38,0.35)";
  ctx.lineWidth = 7;
  for (let i = 0; i < 26; i++) {
    const y = 1650 + i * 42;
    if (y < cam.y - 40 || y > cam.y + cam.h + 40) continue;
    ctx.beginPath();
    ctx.moveTo(2150, y);
    ctx.quadraticCurveTo(2800, y - 60, 3450, y + 30);
    ctx.stroke();
  }
  ctx.restore();
}

function strokePath(ctx, points, width, style, dash) {
  ctx.save();
  ctx.strokeStyle = style; ctx.lineWidth = width;
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i + 1 < points.length; i++) {
    const mx = (points[i][0] + points[i + 1][0]) / 2;
    const my = (points[i][1] + points[i + 1][1]) / 2;
    ctx.quadraticCurveTo(points[i][0], points[i][1], mx, my);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last[0], last[1]);
  ctx.stroke();
  ctx.restore();
}

function drawLakeAndRiver(ctx, cam, time) {
  strokePath(ctx, RIVER, 96, "#3f7fa8");
  strokePath(ctx, RIVER, 74, "#4f97c4");
  strokePath(ctx, RIVER, 10, "rgba(220,245,255,0.35)", [26, 42]);
  const g = ctx.createRadialGradient(LAKE.x - 90, LAKE.y - 70, 60, LAKE.x, LAKE.y, LAKE.rx);
  g.addColorStop(0, "#63a9cf"); g.addColorStop(1, "#3f7fa8");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, -0.18, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(240,220,170,0.8)"; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx + 8, LAKE.ry + 8, -0.18, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    const wx = LAKE.x - 260 + i * 82 + Math.sin(time * 0.7 + i) * 14;
    const wy = LAKE.y - 120 + (i % 3) * 105;
    if (!visible(cam, wx, wy)) continue;
    ctx.beginPath(); ctx.arc(wx, wy, 26, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
}

function drawRoads(ctx, cam) {
  for (const road of ROADS) {
    strokePath(ctx, road, 62, "#9a7c52");
    strokePath(ctx, road, 50, "#c2a06b");
    strokePath(ctx, road, 4, "rgba(255,240,205,0.55)", [30, 34]);
  }
  // Town plaza around the fountain.
  ctx.fillStyle = "#cbb287";
  ctx.beginPath(); ctx.arc(1500, 2620, 205, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(146,110,70,0.6)"; ctx.lineWidth = 5;
  for (const r of [70, 130, 195]) { ctx.beginPath(); ctx.arc(1500, 2620, r, 0, Math.PI * 2); ctx.stroke(); }
}

function drawFlowers(ctx, cam) {
  const petals = ["#ff8fb2", "#ffd166", "#ffffff", "#c39bff"];
  for (const f of FLOWERS) {
    if (!visible(cam, f.x, f.y, 40)) continue;
    ctx.fillStyle = petals[Math.floor(f.v * petals.length)];
    ctx.beginPath(); ctx.arc(f.x, f.y, 4.2 * f.s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath(); ctx.arc(f.x, f.y, 1.7 * f.s, 0, Math.PI * 2); ctx.fill();
  }
}

function drawWorldEdge(ctx) {
  ctx.strokeStyle = "rgba(60,44,26,0.55)"; ctx.lineWidth = 26;
  ctx.strokeRect(13, 13, WORLD.w - 26, WORLD.h - 26);
}

export function drawNature(ctx, cam, time) {
  for (const r of ROCKS) {
    if (!visible(cam, r.x, r.y, 90)) continue;
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath(); ctx.ellipse(r.x + 8, r.y + 16 * r.s, 30 * r.s, 11 * r.s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = r.v > 0.5 ? "#8d8d84" : "#7a7a70";
    ctx.beginPath();
    ctx.moveTo(r.x - 30 * r.s, r.y + 14 * r.s);
    ctx.lineTo(r.x - 12 * r.s, r.y - 24 * r.s);
    ctx.lineTo(r.x + 16 * r.s, r.y - 30 * r.s);
    ctx.lineTo(r.x + 32 * r.s, r.y + 14 * r.s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.moveTo(r.x - 12 * r.s, r.y - 24 * r.s);
    ctx.lineTo(r.x + 16 * r.s, r.y - 30 * r.s);
    ctx.lineTo(r.x + 4 * r.s, r.y - 2 * r.s);
    ctx.closePath(); ctx.fill();
  }
  const sorted = [...TREES.map(t => ({ ...t, pine: false })), ...PINES.map(t => ({ ...t, pine: true }))]
    .filter(t => visible(cam, t.x, t.y, 130)).sort((a, b) => a.y - b.y);
  for (const t of sorted) (t.pine ? drawPine : drawTree)(ctx, t, time);
}

function drawTree(ctx, t, time) {
  const sway = Math.sin(time * 0.9 + t.x * 0.01) * 2.2;
  ctx.fillStyle = "rgba(0,0,0,0.20)";
  ctx.beginPath(); ctx.ellipse(t.x + 16, t.y + 8, 40 * t.s, 14 * t.s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#6b4a2c";
  ctx.fillRect(t.x - 6 * t.s, t.y - 26 * t.s, 12 * t.s, 34 * t.s);
  const greens = ["#3e7a34", "#4c8a3a", "#5da047"];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = greens[i];
    ctx.beginPath();
    ctx.arc(t.x + sway + (i - 1) * 20 * t.s, t.y - 52 * t.s - (i === 1 ? 20 * t.s : 0),
      (34 - i * 4) * t.s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(255,220,140,0.35)";
  ctx.beginPath(); ctx.arc(t.x + sway - 12 * t.s, t.y - 78 * t.s, 13 * t.s, 0, Math.PI * 2); ctx.fill();
}

function drawPine(ctx, t, time) {
  const sway = Math.sin(time * 0.8 + t.y * 0.01) * 1.8;
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.beginPath(); ctx.ellipse(t.x + 14, t.y + 8, 32 * t.s, 12 * t.s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5a3d24";
  ctx.fillRect(t.x - 5 * t.s, t.y - 18 * t.s, 10 * t.s, 26 * t.s);
  const tiers = ["#2c5a3a", "#35704a", "#40855a"];
  for (let i = 0; i < 3; i++) {
    const w = (40 - i * 10) * t.s, top = t.y - (58 + i * 34) * t.s, base = t.y - (6 + i * 30) * t.s;
    ctx.fillStyle = tiers[i];
    ctx.beginPath();
    ctx.moveTo(t.x + sway, top);
    ctx.lineTo(t.x - w, base); ctx.lineTo(t.x + w, base);
    ctx.closePath(); ctx.fill();
  }
}

export function drawBuildings(ctx, cam, time) {
  for (const h of HOUSES) {
    if (!visible(cam, h.x, h.y, 260)) continue;
    ctx.fillStyle = "rgba(0,0,0,0.24)";
    ctx.fillRect(h.x - h.w / 2 + 12, h.y - h.h / 2 + 18, h.w, h.h);
    ctx.fillStyle = "#f0e2c4";
    ctx.fillRect(h.x - h.w / 2, h.y - h.h / 2, h.w, h.h);
    ctx.fillStyle = h.roof;
    ctx.beginPath();
    ctx.moveTo(h.x - h.w / 2 - 14, h.y - h.h / 2 + 6);
    ctx.lineTo(h.x, h.y - h.h / 2 - 52);
    ctx.lineTo(h.x + h.w / 2 + 14, h.y - h.h / 2 + 6);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.beginPath();
    ctx.moveTo(h.x, h.y - h.h / 2 - 52);
    ctx.lineTo(h.x + h.w / 2 + 14, h.y - h.h / 2 + 6);
    ctx.lineTo(h.x, h.y - h.h / 2 + 6);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#6b4a2c";
    ctx.fillRect(h.x - 13, h.y + h.h / 2 - 44, 26, 44);
    ctx.fillStyle = "#ffd98a";
    ctx.fillRect(h.x - h.w / 2 + 16, h.y - 8, 22, 26);
    ctx.fillRect(h.x + h.w / 2 - 38, h.y - 8, 22, 26);
    ctx.strokeStyle = "#6b4a2c"; ctx.lineWidth = 3;
    ctx.strokeRect(h.x - h.w / 2 + 16, h.y - 8, 22, 26);
    ctx.strokeRect(h.x + h.w / 2 - 38, h.y - 8, 22, 26);
    label(ctx, h.label, h.x, h.y + h.h / 2 + 26);
  }
  for (const lm of LANDMARKS) if (visible(cam, lm.x, lm.y, 380)) drawLandmark(ctx, lm, time);
}

function label(ctx, text, x, y, size = 19) {
  ctx.save();
  ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = "center";
  ctx.lineWidth = 5; ctx.strokeStyle = "rgba(30,20,10,0.75)";
  ctx.strokeText(text, x, y);
  ctx.fillStyle = "#fff3d6";
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawLandmark(ctx, lm, time) {
  const { x, y } = lm;
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.beginPath(); ctx.ellipse(x + 14, y + 16, 74, 22, 0, 0, Math.PI * 2); ctx.fill();
  if (lm.kind === "fountain") {
    ctx.fillStyle = "#9db8c4"; ctx.beginPath(); ctx.arc(x, y, 66, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5fa8cf"; ctx.beginPath(); ctx.arc(x, y, 54, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c7d8e0"; ctx.fillRect(x - 9, y - 78, 18, 78);
    ctx.fillStyle = "#ffb35c"; ctx.beginPath(); ctx.arc(x, y - 92, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(230,250,255,0.85)"; ctx.lineWidth = 4;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x, y - 86);
      ctx.quadraticCurveTo(x + i * 26, y - 118 + Math.sin(time * 3 + i) * 4, x + i * 34, y - 18);
      ctx.stroke();
    }
  } else if (lm.kind === "mill") {
    ctx.fillStyle = "#e8dcc0";
    ctx.beginPath(); ctx.moveTo(x - 52, y + 70); ctx.lineTo(x - 34, y - 90);
    ctx.lineTo(x + 34, y - 90); ctx.lineTo(x + 52, y + 70); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#a34a32";
    ctx.beginPath(); ctx.moveTo(x - 46, y - 88); ctx.lineTo(x, y - 142); ctx.lineTo(x + 46, y - 88); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(x, y - 96); ctx.rotate(time * 0.35);
    ctx.fillStyle = "rgba(255,248,225,0.94)";
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-7, -118, 34, 112); }
    ctx.restore();
    ctx.fillStyle = "#6b4a2c"; ctx.beginPath(); ctx.arc(x, y - 96, 12, 0, Math.PI * 2); ctx.fill();
  } else if (lm.kind === "tower" || lm.kind === "lighthouse") {
    const stripe = lm.kind === "lighthouse";
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = stripe ? (i % 2 ? "#f2ede0" : "#c64b3f") : (i % 2 ? "#a8a294" : "#96917f");
      const w = 76 - i * 7;
      ctx.fillRect(x - w / 2, y + 66 - (i + 1) * 46, w, 46);
    }
    ctx.fillStyle = "#ffd98a";
    ctx.beginPath(); ctx.arc(x, y - 188, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5a4632";
    ctx.beginPath(); ctx.moveTo(x - 38, y - 204); ctx.lineTo(x, y - 252); ctx.lineTo(x + 38, y - 204); ctx.closePath(); ctx.fill();
    if (stripe) {
      const g = ctx.createRadialGradient(x, y - 188, 8, x, y - 188, 330);
      g.addColorStop(0, "rgba(255,225,150,0.4)"); g.addColorStop(1, "rgba(255,225,150,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 188, 330, 0, Math.PI * 2); ctx.fill();
    }
  } else if (lm.kind === "arch") {
    ctx.fillStyle = "#8a7d6c";
    ctx.fillRect(x - 96, y - 120, 42, 190); ctx.fillRect(x + 54, y - 120, 42, 190);
    ctx.fillRect(x - 110, y - 168, 220, 52);
    ctx.fillStyle = "#6f6355";
    ctx.fillRect(x - 110, y - 168, 220, 14);
    ctx.fillStyle = "#ffb35c";
    ctx.beginPath(); ctx.arc(x, y - 196, 15 + Math.sin(time * 2.4) * 2.5, 0, Math.PI * 2); ctx.fill();
  } else if (lm.kind === "falls") {
    ctx.fillStyle = "#7d7a6e";
    ctx.beginPath(); ctx.moveTo(x - 130, y + 90); ctx.lineTo(x - 70, y - 150);
    ctx.lineTo(x + 80, y - 150); ctx.lineTo(x + 140, y + 90); ctx.closePath(); ctx.fill();
    const g = ctx.createLinearGradient(x, y - 150, x, y + 90);
    g.addColorStop(0, "#cfeeff"); g.addColorStop(1, "#5fa8cf");
    ctx.fillStyle = g; ctx.fillRect(x - 34, y - 148, 68, 238);
    ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      const fx = x - 24 + i * 16;
      ctx.beginPath(); ctx.moveTo(fx, y - 140 + ((time * 160 + i * 60) % 70));
      ctx.lineTo(fx, y - 60 + ((time * 160 + i * 60) % 70)); ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath(); ctx.ellipse(x, y + 96, 86, 24, 0, 0, Math.PI * 2); ctx.fill();
  } else if (lm.kind === "bridge") {
    ctx.fillStyle = "#a89a80";
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.62);
    ctx.fillRect(-150, -44, 300, 88);
    ctx.fillStyle = "#c2b294"; ctx.fillRect(-150, -34, 300, 68);
    ctx.fillStyle = "#8a7d64";
    for (let i = -4; i <= 4; i++) ctx.fillRect(i * 34 - 4, -44, 8, 88);
    ctx.restore();
  }
  if (lm.kind !== "inn") label(ctx, lm.name, x, y + 118, 21);
}
