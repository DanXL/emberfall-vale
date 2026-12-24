// Emberfall Vale — cartography. The minimap and the full map are drawn from the same
// world data as the land itself, so every road, river and shrine sits where it should.
import { WORLD, REGIONS, ROADS, RIVER, LAKE, LANDMARKS, SHRINES, CARTS } from "./world-data.js";

function painter(ctx, w, h) {
  const sx = w / WORLD.w, sy = h / WORLD.h;
  return { x: (wx) => wx * sx, y: (wy) => wy * sy, sx, sy };
}

function drawBase(ctx, w, h, detailed) {
  const p = painter(ctx, w, h);
  ctx.fillStyle = "#5d8a4a";
  ctx.fillRect(0, 0, w, h);
  for (const r of REGIONS) {
    ctx.fillStyle = r.ground;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.ellipse(p.x(r.x), p.y(r.y), r.r * p.sx, r.r * p.sy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // river and lake
  ctx.strokeStyle = "#4f97c4"; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(3, 74 * p.sx);
  ctx.beginPath();
  RIVER.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(p.x(x), p.y(y)) : ctx.lineTo(p.x(x), p.y(y))));
  ctx.stroke();
  ctx.fillStyle = "#4f97c4";
  ctx.beginPath();
  ctx.ellipse(p.x(LAKE.x), p.y(LAKE.y), LAKE.rx * p.sx, LAKE.ry * p.sy, -0.18, 0, Math.PI * 2);
  ctx.fill();
  // roads
  ctx.strokeStyle = "#e3c88f";
  ctx.lineWidth = Math.max(2, 46 * p.sx);
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(p.x(x), p.y(y)) : ctx.lineTo(p.x(x), p.y(y))));
    ctx.stroke();
  }
  if (detailed) {
    ctx.textAlign = "center";
    for (const r of REGIONS) {
      ctx.font = "bold 17px Georgia, serif";
      ctx.lineWidth = 4; ctx.strokeStyle = "rgba(30,20,10,0.65)";
      ctx.strokeText(r.name.toUpperCase(), p.x(r.x), p.y(r.y) - r.r * p.sy * 0.55);
      ctx.fillStyle = "#fff3d6";
      ctx.fillText(r.name.toUpperCase(), p.x(r.x), p.y(r.y) - r.r * p.sy * 0.55);
    }
    ctx.font = "italic 13px Georgia, serif";
    for (const lm of LANDMARKS) {
      ctx.fillStyle = "#2a1f12";
      ctx.beginPath();
      ctx.moveTo(p.x(lm.x), p.y(lm.y) - 7);
      ctx.lineTo(p.x(lm.x) - 6, p.y(lm.y) + 5);
      ctx.lineTo(p.x(lm.x) + 6, p.y(lm.y) + 5);
      ctx.closePath(); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,243,214,0.8)";
      ctx.strokeText(lm.name, p.x(lm.x), p.y(lm.y) + 20);
      ctx.fillStyle = "#3a2a16";
      ctx.fillText(lm.name, p.x(lm.x), p.y(lm.y) + 20);
    }
  }
  return p;
}

function drawMarkers(ctx, p, state, detailed) {
  const t = state.time;
  for (const s of SHRINES) {
    const lit = state.litShrines.has(s.id);
    ctx.fillStyle = lit ? "#ffb35c" : "#cfd8dc";
    ctx.font = `${detailed ? 19 : 13}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.fillText("✦", p.x(s.x), p.y(s.y) + 5);
  }
  ctx.fillStyle = "#5a4632";
  for (const c of CARTS) ctx.fillRect(p.x(c.x) - 4, p.y(c.y) - 4, 8, 8);
  if (state.waypoint) {
    ctx.fillStyle = "#7fd4ff";
    ctx.font = `${detailed ? 20 : 14}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.fillText("⚑", p.x(state.waypoint.x), p.y(state.waypoint.y));
  }
  const quest = state.questTarget;
  if (quest) {
    // golden route line from the player to the quest, so the next road is always readable
    ctx.strokeStyle = "rgba(255,190,80,0.9)";
    ctx.lineWidth = detailed ? 3.5 : 2.5;
    ctx.setLineDash([8, 7]);
    ctx.lineDashOffset = -t * 26;
    ctx.beginPath();
    ctx.moveTo(p.x(state.player.x), p.y(state.player.y));
    ctx.lineTo(p.x(quest.x), p.y(quest.y));
    ctx.stroke();
    ctx.setLineDash([]);
    const pulse = 1 + Math.sin(t * 4) * 0.18;
    ctx.save();
    ctx.translate(p.x(quest.x), p.y(quest.y));
    ctx.scale(pulse, pulse);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#ffd166";
    ctx.strokeStyle = "#7a4d12"; ctx.lineWidth = 2;
    const s = detailed ? 10 : 7;
    ctx.fillRect(-s / 2, -s / 2, s, s);
    ctx.strokeRect(-s / 2, -s / 2, s, s);
    ctx.restore();
    if (detailed) {
      ctx.font = "bold 14px Georgia, serif"; ctx.textAlign = "center";
      ctx.lineWidth = 3.5; ctx.strokeStyle = "rgba(30,20,10,0.7)";
      ctx.strokeText(quest.label, p.x(quest.x), p.y(quest.y) - 16);
      ctx.fillStyle = "#ffd166";
      ctx.fillText(quest.label, p.x(quest.x), p.y(quest.y) - 16);
    }
  }
  // the player, with a facing wedge
  ctx.save();
  ctx.translate(p.x(state.player.x), p.y(state.player.y));
  ctx.rotate(state.player.angle);
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-4, -7); ctx.lineTo(-4, 7); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#2e7f86"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(p.x(state.player.x), p.y(state.player.y), detailed ? 7 : 5, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
}

export function drawMinimap(canvas, state) {
  const ctx = canvas.getContext("2d");
  const p = drawBase(ctx, canvas.width, canvas.height, false);
  drawMarkers(ctx, p, state, false);
}

export function drawFullMap(canvas, state) {
  const ctx = canvas.getContext("2d");
  const p = drawBase(ctx, canvas.width, canvas.height, true);
  drawMarkers(ctx, p, state, true);
  // compass rose
  ctx.save();
  ctx.translate(canvas.width - 52, 54);
  ctx.fillStyle = "#fff3d6"; ctx.font = "bold 17px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("N", 0, -26);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = "#ffb35c";
  ctx.fillRect(-4, -22, 8, 44); ctx.fillRect(-22, -4, 44, 8);
  ctx.restore();
}

export function mapClickToWorld(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * WORLD.w,
    y: ((event.clientY - rect.top) / rect.height) * WORLD.h,
  };
}
