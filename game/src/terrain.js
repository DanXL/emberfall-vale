// The ground itself, painted once onto an offscreen canvas: meadows, wheat,
// pinewood floor, the river, Mirror Lake, the southern sea, and the road
// network that makes the valley crossable.
import { WORLD_W, WORLD_H, DISTRICTS, NODES, EDGES, BRIDGES, LAKE, riverX } from "./world.js";
import { makeRng, range } from "./rng.js";

function blob(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function paintMeadows(ctx, rng) {
  const base = ctx.createLinearGradient(0, 0, WORLD_W, WORLD_H);
  base.addColorStop(0, "#79b364");
  base.addColorStop(0.45, "#6cab5c");
  base.addColorStop(1, "#5f9e5e");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  for (const d of DISTRICTS) blob(ctx, d.x, d.y, d.r * 1.5, d.tint, 0.55);
  // Pinewood floor runs darker and cooler.
  blob(ctx, 2900, 1350, 780, "#3f7a4e", 0.65);
  blob(ctx, 3200, 900, 620, "#477f52", 0.5);
  // Wheatmere is one great golden field.
  blob(ctx, 640, 640, 640, "#d9bd63", 0.8);
  for (let i = 0; i < 260; i++) {
    blob(ctx, range(rng, 0, WORLD_W), range(rng, 0, WORLD_H),
      range(rng, 90, 320), rng() < 0.5 ? "#86c06e" : "#5c9a58", 0.35);
  }
  // Field stripes around the windmill.
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = "#a8842f";
  for (let i = -6; i < 7; i++) ctx.fillRect(640 + i * 74, 300, 34, 700);
  ctx.restore();
}

function waterPath(ctx) {
  ctx.beginPath();
  // River ribbon.
  ctx.moveTo(riverX(-40) - 78, -40);
  for (let y = -40; y <= 2320; y += 40) ctx.lineTo(riverX(y) - 78, y);
  for (let y = 2320; y >= -40; y -= 40) ctx.lineTo(riverX(y) + 78, y);
  ctx.closePath();
}

function paintWater(ctx, rng) {
  // Sandy banks first, wider than the water.
  ctx.save();
  ctx.strokeStyle = "#e3d29b";
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let y = -40; y <= 2300; y += 40) {
    const x = riverX(y);
    if (y === -40) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.lineWidth = 196;
  ctx.stroke();
  ctx.restore();
  // Sea shore sand.
  ctx.beginPath();
  ctx.moveTo(0, WORLD_H);
  for (let x = 0; x <= WORLD_W; x += 60) {
    ctx.lineTo(x, 2206 + Math.sin(x / 520) * 90 + Math.sin(x / 211) * 34);
  }
  ctx.lineTo(WORLD_W, WORLD_H);
  ctx.closePath();
  ctx.fillStyle = "#e8d8a4";
  ctx.fill();
  // Lake sand rim.
  ctx.beginPath();
  ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx + 26, LAKE.ry + 22, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#e3d29b";
  ctx.fill();

  const deep = ctx.createLinearGradient(0, 0, 0, WORLD_H);
  deep.addColorStop(0, "#3d8fb8");
  deep.addColorStop(0.6, "#2f7fae");
  deep.addColorStop(1, "#256f9c");
  ctx.fillStyle = deep;
  waterPath(ctx);
  ctx.fill();
  // Sea.
  ctx.beginPath();
  ctx.moveTo(0, WORLD_H);
  for (let x = 0; x <= WORLD_W; x += 60) {
    ctx.lineTo(x, 2240 + Math.sin(x / 520) * 90 + Math.sin(x / 211) * 34);
  }
  ctx.lineTo(WORLD_W, WORLD_H);
  ctx.closePath();
  ctx.fill();
  // Lake.
  ctx.beginPath();
  ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, Math.PI * 2);
  const lakeG = ctx.createRadialGradient(LAKE.x, LAKE.y, 30, LAKE.x, LAKE.y, LAKE.rx);
  lakeG.addColorStop(0, "#57b3cf");
  lakeG.addColorStop(1, "#2f7fae");
  ctx.fillStyle = lakeG;
  ctx.fill();
  // Sparkle strokes, frozen into the paint; live shimmer is drawn per frame.
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (let i = 0; i < 220; i++) {
    const y = range(rng, 0, 2260);
    const x = riverX(y) + range(rng, -52, 52);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + range(rng, 14, 42), y + range(rng, -3, 3));
    ctx.stroke();
  }
  ctx.restore();
}

function paintRoads(ctx) {
  const stroke = (width, color) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const [a, b] of EDGES) {
      ctx.beginPath();
      ctx.moveTo(NODES[a].x, NODES[a].y);
      const mx = (NODES[a].x + NODES[b].x) / 2;
      const my = (NODES[a].y + NODES[b].y) / 2;
      const bend = Math.sin((NODES[a].x + NODES[b].y) / 300) * 46;
      ctx.quadraticCurveTo(mx + bend, my - bend * 0.6, NODES[b].x, NODES[b].y);
      ctx.stroke();
    }
    ctx.restore();
  };
  stroke(58, "#c9b183");   // worn edge
  stroke(44, "#dec79c");   // packed earth
  stroke(30, "#e9d7ae");   // pale centre where feet and wheels pass
  // Market plaza.
  ctx.beginPath();
  ctx.arc(1420, 1280, 168, 0, Math.PI * 2);
  ctx.fillStyle = "#e2cd9f";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1420, 1280, 168, 0, Math.PI * 2);
  ctx.strokeStyle = "#c9b183";
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(1420, 1280, 96, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(160,130,80,0.5)";
  ctx.lineWidth = 5;
  ctx.stroke();
  // Harbor dock.
  ctx.save();
  ctx.fillStyle = "#9a7350";
  ctx.fillRect(520, 2136, 420, 34);
  ctx.fillStyle = "#7d5a3c";
  for (let x = 532; x < 930; x += 42) ctx.fillRect(x, 2136, 5, 34);
  ctx.restore();
}

function paintBridges(ctx) {
  for (const b of BRIDGES) {
    const cx = riverX(b.y);
    ctx.save();
    ctx.fillStyle = "#a87f57";
    ctx.fillRect(cx - 150, b.y - 46, 300, 92);
    ctx.fillStyle = "#8a6742";
    for (let x = cx - 146; x < cx + 146; x += 26) ctx.fillRect(x, b.y - 46, 4, 92);
    ctx.fillStyle = "#6e5133";
    ctx.fillRect(cx - 150, b.y - 52, 300, 10);
    ctx.fillRect(cx - 150, b.y + 42, 300, 10);
    for (let x = cx - 140; x <= cx + 140; x += 47) {
      ctx.fillRect(x, b.y - 60, 9, 22);
      ctx.fillRect(x, b.y + 38, 9, 22);
    }
    ctx.restore();
  }
}

export function paintTerrain() {
  const c = document.createElement("canvas");
  c.width = WORLD_W;
  c.height = WORLD_H;
  const ctx = c.getContext("2d");
  const rng = makeRng(777);
  paintMeadows(ctx, rng);
  paintWater(ctx, rng);
  paintRoads(ctx);
  paintBridges(ctx);
  return c;
}

// A tiny painted copy of the valley for the minimap and the full map.
export function paintMinimap(terrain, w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.drawImage(terrain, 0, 0, w, h);
  return c;
}
