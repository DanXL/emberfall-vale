// Everything the player reads at a glance: quest journal, minimap with the
// dotted route, compass, coin and shard counters, the full valley map, the
// title card and dialogue.
import { WORLD_W, WORLD_H, LANDMARKS, findRoute } from "./world.js";
import { CHAPTERS, chapterTarget } from "./quests.js";
import { clamp } from "./rng.js";

export const VIEW_W = 1280;
export const VIEW_H = 720;

function panel(ctx, x, y, w, h, alpha = 0.82) {
  ctx.save();
  ctx.fillStyle = `rgba(18,30,40,${alpha})`;
  ctx.strokeStyle = "rgba(255,217,138,0.55)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(" ");
  let line = "";
  let yy = y;
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineH;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

export function drawQuestPanel(ctx, state) {
  const ch = CHAPTERS[state.chapter];
  panel(ctx, 18, 18, 372, 136);
  ctx.fillStyle = "#ffd98a";
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText(ch.title, 36, 48);
  ctx.fillStyle = "#f6ecd8";
  ctx.font = "15px Georgia, serif";
  const endY = wrapText(ctx, ch.objective, 36, 74, 338, 20);
  ctx.fillStyle = "rgba(246,236,216,0.72)";
  ctx.font = "italic 13px Georgia, serif";
  wrapText(ctx, ch.hint, 36, endY + 22, 338, 17);
  // Progress pips for the collection chapters.
  if (ch.id === "shards" || ch.id === "beacons") {
    const total = ch.id === "shards" ? state.shards.length : state.beacons.length;
    const done = ch.id === "shards"
      ? state.shards.filter((s) => s.taken).length
      : state.beacons.filter((b) => b.lit).length;
    for (let i = 0; i < total; i++) {
      ctx.fillStyle = i < done ? "#ffd166" : "rgba(246,236,216,0.3)";
      ctx.beginPath();
      ctx.arc(348 + i * 0, 40, 1, 0, Math.PI * 2); // placeholder keeps layout stable
      ctx.fill();
      ctx.save();
      ctx.translate(330 + i * 20, 40);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-5, -5, 10, 10);
      ctx.restore();
    }
  }
}

export function drawCounters(ctx, state) {
  panel(ctx, 18, VIEW_H - 64, 300, 46, 0.72);
  ctx.textAlign = "left";
  ctx.font = "bold 16px Georgia, serif";
  ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.arc(42, VIEW_H - 41, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#8a5a1c";
  ctx.font = "bold 12px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("e", 42, VIEW_H - 37);
  ctx.textAlign = "left";
  ctx.fillStyle = "#f6ecd8";
  ctx.font = "bold 16px Georgia, serif";
  ctx.fillText(`${state.coins}`, 60, VIEW_H - 35);
  // Shards held.
  const held = state.shards.filter((s) => s.taken).length;
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.translate(128 + i * 24, VIEW_H - 41);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = i < held ? "#ffd166" : "rgba(246,236,216,0.28)";
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
  }
  ctx.fillStyle = "rgba(246,236,216,0.85)";
  ctx.font = "14px Georgia, serif";
  const mode = state.inCart ? "Dune-cart" : state.player.sprinting ? "Sprinting" : "On foot";
  ctx.fillText(mode, 212, VIEW_H - 35);
  // Stamina bar.
  if (!state.inCart && state.stamina < 0.999) {
    ctx.fillStyle = "rgba(18,30,40,0.7)";
    ctx.fillRect(18, VIEW_H - 78, 180, 8);
    ctx.fillStyle = "#74bd62";
    ctx.fillRect(19, VIEW_H - 77, 178 * clamp(state.stamina, 0, 1), 6);
  }
}

export function drawCompass(ctx, state) {
  const cx = VIEW_W / 2;
  panel(ctx, cx - 150, 16, 300, 34, 0.6);
  const target = chapterTarget(state);
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "center";
  const dirs = [["W", -150], ["NW", -100], ["N", -50], ["NE", 0], ["E", 50], ["SE", 100], ["S", 150]];
  // The strip scrolls with the traveler's heading.
  const heading = state.inCart ? state.cart.angle : state.player.heading;
  for (const [label] of dirs) {
    const angles = { N: -Math.PI / 2, NE: -Math.PI / 4, E: 0, SE: Math.PI / 4, S: Math.PI / 2, SW: 3 * Math.PI / 4, W: Math.PI, NW: -3 * Math.PI / 4 };
    let rel = angles[label] - heading;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    if (Math.abs(rel) > 1.15) continue;
    ctx.fillStyle = label === "N" ? "#ffd166" : "rgba(246,236,216,0.85)";
    ctx.fillText(label, cx + rel * 118, 39);
  }
  if (target) {
    let rel = Math.atan2(target.y - state.player.y, target.x - state.player.x) - heading;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    const tx = cx + clamp(rel, -1.15, 1.15) * 118;
    ctx.fillStyle = "#ffd166";
    ctx.save();
    ctx.translate(tx, 33);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
    const metres = Math.round(Math.hypot(target.x - state.player.x, target.y - state.player.y) / 10);
    ctx.fillStyle = "#f6ecd8";
    ctx.font = "13px Georgia, serif";
    ctx.fillText(`${metres} m`, cx, 66);
  }
}

export function drawMinimap(ctx, state, minimapImg) {
  const w = 252;
  const h = Math.round((w * WORLD_H) / WORLD_W);
  const x = VIEW_W - w - 18;
  const y = 18;
  panel(ctx, x - 8, y - 8, w + 16, h + 16, 0.85);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.clip();
  ctx.drawImage(minimapImg, x, y, w, h);
  const sx = (wx) => x + (wx / WORLD_W) * w;
  const sy = (wy) => y + (wy / WORLD_H) * h;
  // Landmarks.
  ctx.font = "10px Georgia, serif";
  ctx.textAlign = "left";
  for (const lm of LANDMARKS) {
    ctx.fillStyle = "#fff3cf";
    ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(60,40,10,0.8)";
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
  // Dotted route to the objective.
  const target = chapterTarget(state);
  if (target) {
    const route = findRoute(state.player.x, state.player.y, target.x, target.y);
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 3.6;
    ctx.setLineDash([1, 8]);
    ctx.lineCap = "round";
    ctx.beginPath();
    route.forEach((p, i) => (i === 0 ? ctx.moveTo(sx(p.x), sy(p.y)) : ctx.lineTo(sx(p.x), sy(p.y))));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.save();
    ctx.translate(sx(target.x), sy(target.y));
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
  }
  // The traveler, with a heading wedge.
  const px = sx(state.player.x);
  const py = sy(state.player.y);
  const heading = state.inCart ? state.cart.angle : state.player.heading;
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.arc(px, py, 15, heading - 0.45, heading + 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#2e7d7b";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "rgba(246,236,216,0.9)";
  ctx.font = "italic 12px Georgia, serif";
  ctx.textAlign = "right";
  ctx.fillText("M — valley map", x + w, y + h + 26);
}

export function drawRouteInWorld(ctx, state, cam, time) {
  const target = chapterTarget(state);
  if (!target) return;
  const route = findRoute(state.player.x, state.player.y, target.x, target.y);
  ctx.save();
  ctx.strokeStyle = "rgba(255,209,102,0.85)";
  ctx.lineWidth = 5;
  ctx.setLineDash([2, 16]);
  ctx.lineCap = "round";
  ctx.lineDashOffset = -time * 34;
  ctx.beginPath();
  route.forEach((p, i) =>
    i === 0 ? ctx.moveTo(p.x - cam.x, p.y - cam.y) : ctx.lineTo(p.x - cam.x, p.y - cam.y));
  ctx.stroke();
  ctx.setLineDash([]);
  // Objective beacon of light.
  const tx = target.x - cam.x;
  const ty = target.y - cam.y;
  const g = ctx.createLinearGradient(tx, ty - 190, tx, ty);
  g.addColorStop(0, "rgba(255,209,102,0)");
  g.addColorStop(1, "rgba(255,209,102,0.4)");
  ctx.fillStyle = g;
  ctx.fillRect(tx - 15, ty - 190, 30, 190);
  ctx.save();
  ctx.translate(tx, ty - 46 + Math.sin(time * 3) * 6);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(-9, -9, 18, 18);
  ctx.fillStyle = "#fff3cf";
  ctx.fillRect(-4.5, -4.5, 9, 9);
  ctx.restore();
  ctx.restore();
}

export function drawFullMap(ctx, state, minimapImg) {
  ctx.fillStyle = "rgba(10,18,26,0.78)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const w = 806;
  const h = Math.round((w * WORLD_H) / WORLD_W);
  const x = (VIEW_W - w) / 2;
  const y = (VIEW_H - h) / 2 - 8;
  panel(ctx, x - 14, y - 44, w + 28, h + 74, 0.94);
  ctx.fillStyle = "#ffd98a";
  ctx.font = "bold 24px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("Emberfall Vale", x, y - 14);
  ctx.fillStyle = "rgba(246,236,216,0.8)";
  ctx.font = "italic 14px Georgia, serif";
  ctx.textAlign = "right";
  ctx.fillText("M or Esc to close · dotted line is your route", x + w, y - 14);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.clip();
  ctx.drawImage(minimapImg, x, y, w, h);
  const sx = (wx) => x + (wx / WORLD_W) * w;
  const sy = (wy) => y + (wy / WORLD_H) * h;
  const target = chapterTarget(state);
  if (target) {
    const route = findRoute(state.player.x, state.player.y, target.x, target.y);
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 4;
    ctx.setLineDash([1, 11]);
    ctx.lineCap = "round";
    ctx.beginPath();
    route.forEach((p, i) => (i === 0 ? ctx.moveTo(sx(p.x), sy(p.y)) : ctx.lineTo(sx(p.x), sy(p.y))));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "center";
  for (const lm of LANDMARKS) {
    ctx.fillStyle = "#fff3cf";
    ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(60,40,10,0.9)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = "rgba(20,32,42,0.85)";
    const tw = ctx.measureText(lm.name).width;
    ctx.fillRect(sx(lm.x) - tw / 2 - 6, sy(lm.y) - 34, tw + 12, 21);
    ctx.fillStyle = "#f6ecd8";
    ctx.fillText(lm.name, sx(lm.x), sy(lm.y) - 19);
  }
  // Shards and beacons still outstanding.
  for (const s of state.shards) {
    if (s.taken) continue;
    ctx.save();
    ctx.translate(sx(s.x), sy(s.y));
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();
  }
  for (const b of state.beacons) {
    ctx.fillStyle = b.lit ? "#ffb84d" : "rgba(246,236,216,0.55)";
    ctx.beginPath(); ctx.arc(sx(b.x), sy(b.y), 6, 0, Math.PI * 2); ctx.fill();
  }
  const px = sx(state.player.x);
  const py = sy(state.player.y);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#2e7d7b";
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.fillStyle = "#12303a";
  ctx.font = "bold 13px Georgia, serif";
  ctx.fillText("You", px, py - 14);
  ctx.restore();
  const ch = CHAPTERS[state.chapter];
  ctx.fillStyle = "#f6ecd8";
  ctx.font = "16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(`${ch.title} — ${ch.objective}`, VIEW_W / 2, y + h + 26);
}

export function drawDialogue(ctx, dialogue) {
  if (!dialogue) return;
  panel(ctx, 240, VIEW_H - 168, 800, 128, 0.92);
  ctx.fillStyle = "#ffd98a";
  ctx.font = "bold 18px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText(dialogue.name, 272, VIEW_H - 132);
  ctx.fillStyle = "#f6ecd8";
  ctx.font = "17px Georgia, serif";
  wrapText(ctx, dialogue.text, 272, VIEW_H - 102, 736, 24);
  ctx.fillStyle = "rgba(246,236,216,0.65)";
  ctx.font = "italic 13px Georgia, serif";
  ctx.textAlign = "right";
  ctx.fillText("E — continue", 1008, VIEW_H - 56);
}

export function drawToast(ctx, toast, time) {
  if (!toast || time > toast.until) return;
  const fade = clamp((toast.until - time) / 0.6, 0, 1);
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.font = "bold 20px Georgia, serif";
  const w = ctx.measureText(toast.text).width + 56;
  panel(ctx, (VIEW_W - w) / 2, 96, w, 48, 0.88);
  ctx.fillStyle = "#ffd98a";
  ctx.textAlign = "center";
  ctx.fillText(toast.text, VIEW_W / 2, 127);
  ctx.restore();
}

export function drawPrompt(ctx, text) {
  if (!text) return;
  ctx.font = "bold 16px Georgia, serif";
  const w = ctx.measureText(text).width + 44;
  panel(ctx, (VIEW_W - w) / 2, VIEW_H - 116, w, 40, 0.85);
  ctx.fillStyle = "#f6ecd8";
  ctx.textAlign = "center";
  ctx.fillText(text, VIEW_W / 2, VIEW_H - 90);
}

export function drawControls(ctx) {
  panel(ctx, VIEW_W - 352, VIEW_H - 64, 334, 46, 0.6);
  ctx.fillStyle = "rgba(246,236,216,0.9)";
  ctx.font = "13.5px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("WASD move · Shift sprint · E talk / cart · M map · mouse aims", VIEW_W - 185, VIEW_H - 36);
}

export function drawTitle(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, "rgba(16,28,42,0.25)");
  g.addColorStop(0.55, "rgba(16,28,42,0.05)");
  g.addColorStop(1, "rgba(16,28,42,0.72)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(20,32,42,0.55)";
  ctx.font = "bold 84px Georgia, serif";
  ctx.fillText("EMBERFALL VALE", VIEW_W / 2 + 3, 196 + 3);
  ctx.fillStyle = "#fff3cf";
  ctx.fillText("EMBERFALL VALE", VIEW_W / 2, 196);
  ctx.font = "italic 23px Georgia, serif";
  ctx.fillStyle = "#ffd98a";
  ctx.fillText("an open world in one valley — market, harbor, observatory, crystal hollow", VIEW_W / 2, 238);
  ctx.font = "18px Georgia, serif";
  ctx.fillStyle = "#f6ecd8";
  ctx.fillText("Cross it on foot or by dune-cart. Recover the fallen suns, light the three beacons,", VIEW_W / 2, 292);
  ctx.fillText("and wake the ember fountain before the light goes out.", VIEW_W / 2, 320);
  const pulse = 0.75 + Math.sin(time * 3) * 0.25;
  ctx.save();
  ctx.globalAlpha = pulse;
  panel(ctx, VIEW_W / 2 - 190, 392, 380, 56, 0.9);
  ctx.fillStyle = "#ffd166";
  ctx.font = "bold 22px Georgia, serif";
  ctx.fillText("Press Enter or click to explore", VIEW_W / 2, 428);
  ctx.restore();
  ctx.font = "15px Georgia, serif";
  ctx.fillStyle = "rgba(246,236,216,0.92)";
  ctx.fillText("WASD / arrows — move    Shift — sprint    E — talk, light, drive    M — valley map    Mouse — aim", VIEW_W / 2, 500);
}
