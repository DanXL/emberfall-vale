// Everything that stands up from the ground: trees, houses, the five great
// landmarks, boats, the traveler, villagers and the dune-cart. Drawn with
// soft shadows and a warm rim so screenshots read at a glance.

function shadow(ctx, x, y, rx, ry, alpha = 0.22) {
  ctx.save();
  ctx.fillStyle = `rgba(24,40,28,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x + rx * 0.35, y + ry * 0.4, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawTree(ctx, t, time) {
  const sway = Math.sin(time * 0.9 + t.x * 0.01 + t.y * 0.013) * 2.2;
  shadow(ctx, t.x, t.y, 26 * t.s, 10 * t.s);
  ctx.fillStyle = "#6e4f33";
  ctx.fillRect(t.x - 4 * t.s, t.y - 22 * t.s, 8 * t.s, 24 * t.s);
  if (t.pine) {
    const greens = ["#2e6b45", "#357a4e", "#3f8a57"];
    for (let i = 0; i < 3; i++) {
      const w = (44 - i * 11) * t.s;
      const yBase = t.y - (14 + i * 26) * t.s;
      ctx.fillStyle = greens[i];
      ctx.beginPath();
      ctx.moveTo(t.x - w / 2 + sway * (i + 1) * 0.4, yBase);
      ctx.lineTo(t.x + w / 2 + sway * (i + 1) * 0.4, yBase);
      ctx.lineTo(t.x + sway * (i + 1) * 0.6, yBase - 40 * t.s);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    const warm = t.hue > 0.82;
    const cols = warm ? ["#d98a3d", "#e8a34e", "#f2bc63"] : ["#4c9448", "#5da854", "#74bd62"];
    const blobs = [[0, -52, 34], [-24, -38, 24], [24, -38, 24], [0, -30, 26]];
    blobs.forEach(([dx, dy, r], i) => {
      ctx.fillStyle = cols[Math.min(i, 2)];
      ctx.beginPath();
      ctx.arc(t.x + dx * t.s + sway, t.y + dy * t.s, r * t.s, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "rgba(255,240,190,0.26)";
    ctx.beginPath();
    ctx.arc(t.x - 12 * t.s + sway, t.y - 64 * t.s, 9 * t.s, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawRock(ctx, r) {
  shadow(ctx, r.x, r.y, 20 * r.s, 8 * r.s, 0.18);
  ctx.save();
  ctx.translate(r.x, r.y);
  ctx.rotate(r.a);
  ctx.fillStyle = "#8d99a3";
  ctx.beginPath();
  ctx.moveTo(-20 * r.s, 4 * r.s);
  ctx.lineTo(-9 * r.s, -15 * r.s);
  ctx.lineTo(10 * r.s, -18 * r.s);
  ctx.lineTo(21 * r.s, 2 * r.s);
  ctx.lineTo(8 * r.s, 9 * r.s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#aeb9c2";
  ctx.beginPath();
  ctx.moveTo(-9 * r.s, -15 * r.s);
  ctx.lineTo(10 * r.s, -18 * r.s);
  ctx.lineTo(4 * r.s, -4 * r.s);
  ctx.lineTo(-12 * r.s, -2 * r.s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawHouse(ctx, h, time) {
  shadow(ctx, h.x, h.y + h.h * 0.32, h.w * 0.62, h.h * 0.3);
  const x = h.x - h.w / 2;
  const y = h.y - h.h / 2;
  ctx.fillStyle = h.wall;
  ctx.fillRect(x, y, h.w, h.h);
  ctx.fillStyle = "rgba(120,90,50,0.25)";
  ctx.fillRect(x, y + h.h - 8, h.w, 8);
  // Roof with a lit slope and a shaded slope.
  ctx.fillStyle = h.roof;
  ctx.beginPath();
  ctx.moveTo(x - 9, y + 6);
  ctx.lineTo(h.x, y - h.h * 0.52);
  ctx.lineTo(x + h.w + 9, y + 6);
  ctx.lineTo(x + h.w - 4, y + 16);
  ctx.lineTo(x + 4, y + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,235,200,0.35)";
  ctx.beginPath();
  ctx.moveTo(x - 9, y + 6);
  ctx.lineTo(h.x, y - h.h * 0.52);
  ctx.lineTo(h.x, y + 16);
  ctx.lineTo(x + 4, y + 16);
  ctx.closePath();
  ctx.fill();
  // Chimney with a lazy curl of smoke.
  ctx.fillStyle = "#9a8a7a";
  ctx.fillRect(h.x + h.w * 0.22, y - h.h * 0.42, 11, 22);
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.34)";
  for (let i = 0; i < 3; i++) {
    const p = (time * 0.14 + i / 3 + h.x * 0.001) % 1;
    ctx.beginPath();
    ctx.arc(h.x + h.w * 0.22 + 6 + p * 14, y - h.h * 0.42 - 6 - p * 30, 3 + p * 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Door and glowing windows.
  ctx.fillStyle = "#6e4f33";
  ctx.fillRect(h.x - 8, y + h.h - 30, 16, 30);
  ctx.fillStyle = "#ffd98a";
  ctx.fillRect(x + 12, y + 24, 13, 13);
  ctx.fillRect(x + h.w - 25, y + 24, 13, 13);
  ctx.strokeStyle = "rgba(110,79,51,0.7)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 12, y + 24, 13, 13);
  ctx.strokeRect(x + h.w - 25, y + 24, 13, 13);
}

export function drawMarketStalls(ctx, time) {
  const stalls = [
    { x: 1310, y: 1180, c: "#c94f4f" }, { x: 1530, y: 1180, c: "#4f7dc9" },
    { x: 1290, y: 1390, c: "#58a05c" }, { x: 1550, y: 1390, c: "#e0a63c" },
    { x: 1420, y: 1110, c: "#9c6bc9" },
  ];
  for (const s of stalls) {
    shadow(ctx, s.x, s.y + 18, 46, 14);
    ctx.fillStyle = "#8a6742";
    ctx.fillRect(s.x - 40, s.y, 80, 26);
    ctx.fillStyle = "#a87f57";
    ctx.fillRect(s.x - 40, s.y, 80, 7);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = ["#e86a5e", "#f2bc63", "#74bd62", "#c77dff"][i % 4];
      ctx.beginPath();
      ctx.arc(s.x - 30 + i * 12, s.y - 3, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    // Striped awning.
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? "#f6ecd8" : s.c;
      ctx.beginPath();
      ctx.moveTo(s.x - 48 + i * 16, s.y - 16);
      ctx.lineTo(s.x - 40 + i * 16, s.y - 44);
      ctx.lineTo(s.x - 24 + i * 16, s.y - 44);
      ctx.lineTo(s.x - 32 + i * 16, s.y - 16);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "#6e4f33";
    ctx.fillRect(s.x - 46, s.y - 18, 5, 34);
    ctx.fillRect(s.x + 41, s.y - 18, 5, 34);
  }
  // The ember fountain at the plaza heart.
  const fx = 1420, fy = 1280;
  shadow(ctx, fx, fy + 16, 52, 16);
  ctx.fillStyle = "#9db3bd";
  ctx.beginPath(); ctx.ellipse(fx, fy + 8, 54, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#57b3cf";
  ctx.beginPath(); ctx.ellipse(fx, fy + 4, 46, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7d95a3";
  ctx.fillRect(fx - 6, fy - 44, 12, 48);
  ctx.save();
  ctx.strokeStyle = "rgba(190,235,255,0.85)";
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    const wob = Math.sin(time * 3 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(fx, fy - 46);
    ctx.quadraticCurveTo(fx + i * 17, fy - 66 + wob, fx + i * 24, fy + 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = "#ffb84d";
  ctx.beginPath(); ctx.arc(fx, fy - 52, 8 + Math.sin(time * 4) * 1.5, 0, Math.PI * 2); ctx.fill();
}

export function drawLighthouse(ctx, x, y, time, lit) {
  shadow(ctx, x, y + 8, 52, 16);
  for (let i = 0; i < 5; i++) {
    const w = 58 - i * 6;
    const yy = y - i * 44;
    ctx.fillStyle = i % 2 ? "#f6ecd8" : "#c94f4f";
    ctx.beginPath();
    ctx.moveTo(x - w / 2, yy);
    ctx.lineTo(x + w / 2, yy);
    ctx.lineTo(x + (w - 6) / 2, yy - 44);
    ctx.lineTo(x - (w - 6) / 2, yy - 44);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#33414e";
  ctx.fillRect(x - 22, y - 248, 44, 30);
  ctx.fillStyle = lit ? "#ffe9a3" : "#b9cdd6";
  ctx.fillRect(x - 14, y - 242, 28, 18);
  ctx.fillStyle = "#c94f4f";
  ctx.beginPath();
  ctx.moveTo(x - 28, y - 248);
  ctx.lineTo(x, y - 282);
  ctx.lineTo(x + 28, y - 248);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const a = time * 0.5;
    for (const dir of [a, a + Math.PI]) {
      const g = ctx.createRadialGradient(x, y - 233, 6, x + Math.cos(dir) * 340, y - 233 + Math.sin(dir) * 90, 340);
      g.addColorStop(0, "rgba(255,233,163,0.5)");
      g.addColorStop(1, "rgba(255,233,163,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x, y - 233);
      ctx.lineTo(x + Math.cos(dir - 0.13) * 360, y - 233 + Math.sin(dir - 0.13) * 130);
      ctx.lineTo(x + Math.cos(dir + 0.13) * 360, y - 233 + Math.sin(dir + 0.13) * 130);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawWindmill(ctx, x, y, time) {
  shadow(ctx, x, y + 10, 58, 17);
  ctx.fillStyle = "#e8dcc0";
  ctx.beginPath();
  ctx.moveTo(x - 40, y);
  ctx.lineTo(x + 40, y);
  ctx.lineTo(x + 24, y - 150);
  ctx.lineTo(x - 24, y - 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#c9b183";
  ctx.beginPath();
  ctx.moveTo(x - 40, y);
  ctx.lineTo(x, y);
  ctx.lineTo(x, y - 150);
  ctx.lineTo(x - 24, y - 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#8a5a44";
  ctx.beginPath();
  ctx.moveTo(x - 32, y - 148);
  ctx.lineTo(x, y - 196);
  ctx.lineTo(x + 32, y - 148);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#6e4f33";
  ctx.fillRect(x - 10, y - 38, 20, 38);
  ctx.fillStyle = "#ffd98a";
  ctx.fillRect(x - 8, y - 104, 16, 16);
  // Four lattice sails, always turning.
  ctx.save();
  ctx.translate(x, y - 158);
  ctx.rotate(time * 0.55);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = "rgba(246,236,216,0.92)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(14, -118);
    ctx.lineTo(40, -118);
    ctx.lineTo(10, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#8a6742";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, -122); ctx.stroke();
  }
  ctx.fillStyle = "#6e4f33";
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawObservatory(ctx, x, y, time) {
  shadow(ctx, x, y + 14, 104, 26);
  ctx.fillStyle = "#d9d3c4";
  ctx.fillRect(x - 88, y - 66, 176, 76);
  ctx.fillStyle = "#b9b2a0";
  ctx.fillRect(x - 88, y - 66, 60, 76);
  ctx.fillStyle = "#8a94a3";
  ctx.fillRect(x - 96, y - 78, 192, 14);
  // Dome with its slit open to the sky.
  const dome = ctx.createLinearGradient(x - 70, y - 190, x + 70, y - 70);
  dome.addColorStop(0, "#e8eef2");
  dome.addColorStop(1, "#93a7b5");
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.arc(x, y - 76, 72, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#33414e";
  ctx.save();
  ctx.translate(x, y - 76);
  ctx.rotate(-0.5 + Math.sin(time * 0.05) * 0.12);
  ctx.fillRect(-7, -76, 14, 62);
  ctx.restore();
  // Telescope barrel peeking out.
  ctx.save();
  ctx.translate(x + 26, y - 128);
  ctx.rotate(-0.72);
  ctx.fillStyle = "#c9a24d";
  ctx.fillRect(0, -7, 74, 14);
  ctx.fillStyle = "#8a6d2f";
  ctx.fillRect(62, -9, 14, 18);
  ctx.restore();
  ctx.fillStyle = "#ffd98a";
  for (let i = 0; i < 4; i++) ctx.fillRect(x - 66 + i * 40, y - 44, 16, 20);
  ctx.fillStyle = "#4a5a68";
  ctx.fillRect(x - 13, y - 40, 26, 50);
}

export function drawKeep(ctx, x, y, time, lit) {
  shadow(ctx, x, y + 44, 140, 32);
  const wall = (wx, wy, w, h, tone) => {
    ctx.fillStyle = tone;
    ctx.fillRect(wx, wy, w, h);
    ctx.fillStyle = "rgba(70,80,95,0.35)";
    for (let bx = wx; bx < wx + w - 8; bx += 22) ctx.fillRect(bx, wy - 12, 13, 12);
  };
  wall(x - 118, y - 40, 236, 84, "#a9b4bc");
  wall(x - 132, y - 128, 52, 172, "#98a5af");
  wall(x + 80, y - 128, 52, 172, "#b6c1c9");
  wall(x - 44, y - 208, 88, 252, "#c3ced6");
  for (const [tx, ty, s] of [[x - 106, y - 140, 1], [x + 106, y - 140, 1], [x, y - 220, 1.35]]) {
    ctx.fillStyle = "#7d6a9c";
    ctx.beginPath();
    ctx.moveTo(tx - 34 * s, ty);
    ctx.lineTo(tx, ty - 58 * s);
    ctx.lineTo(tx + 34 * s, ty);
    ctx.closePath();
    ctx.fill();
  }
  // Banner snapping in the wind.
  ctx.strokeStyle = "#5a4632";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - 296); ctx.lineTo(x, y - 240); ctx.stroke();
  ctx.fillStyle = lit ? "#ffb84d" : "#c94f4f";
  ctx.beginPath();
  const wave = Math.sin(time * 5) * 5;
  ctx.moveTo(x, y - 296);
  ctx.quadraticCurveTo(x + 30, y - 292 + wave, x + 54, y - 284 + wave);
  ctx.quadraticCurveTo(x + 30, y - 276 + wave, x, y - 272);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#33414e";
  ctx.beginPath();
  ctx.moveTo(x - 24, y + 44);
  ctx.lineTo(x - 24, y - 6);
  ctx.quadraticCurveTo(x, y - 34, x + 24, y - 6);
  ctx.lineTo(x + 24, y + 44);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ffd98a";
  ctx.fillRect(x - 7, y - 168, 14, 22);
  ctx.fillRect(x - 114, y - 96, 12, 18);
  ctx.fillRect(x + 102, y - 96, 12, 18);
}

export function drawCrystalHollow(ctx, x, y, time, lit) {
  shadow(ctx, x, y + 16, 96, 22, 0.26);
  ctx.fillStyle = "#5d6b74";
  ctx.beginPath();
  ctx.ellipse(x, y + 6, 104, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  const shards = [
    [0, -150, 34, "#9be7ff"], [-52, -104, 24, "#c77dff"], [54, -112, 26, "#7fd4f7"],
    [-88, -62, 17, "#b388ff"], [90, -66, 18, "#9be7ff"], [-24, -84, 16, "#e0b3ff"],
    [28, -70, 15, "#a5f3fc"],
  ];
  for (const [dx, h, w, c] of shards) {
    const glow = 0.55 + Math.sin(time * 2 + dx) * 0.18 + (lit ? 0.35 : 0);
    ctx.save();
    ctx.globalAlpha = Math.min(1, glow + 0.35);
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x + dx - w / 2, y + 8);
    ctx.lineTo(x + dx, y + h);
    ctx.lineTo(x + dx + w / 2, y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.beginPath();
    ctx.moveTo(x + dx - w / 5, y + 8);
    ctx.lineTo(x + dx, y + h);
    ctx.lineTo(x + dx + w / 6, y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  if (lit) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(x, y - 70, 8, x, y - 70, 230);
    g.addColorStop(0, "rgba(155,231,255,0.4)");
    g.addColorStop(1, "rgba(155,231,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - 230, y - 300, 460, 460);
    ctx.restore();
  }
}

export function drawBoat(ctx, b, time) {
  const bob = Math.sin(time * 1.4 + b.x * 0.02) * 3;
  ctx.save();
  ctx.translate(b.x, b.y + bob);
  ctx.rotate(b.a + Math.sin(time * 0.9 + b.x) * 0.03);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath(); ctx.ellipse(0, 12, 52, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = b.c;
  ctx.beginPath();
  ctx.moveTo(-46, 0); ctx.lineTo(46, 0); ctx.lineTo(32, 18); ctx.lineTo(-32, 18);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a6742";
  ctx.fillRect(-3, -52, 6, 54);
  ctx.fillStyle = "#f6ecd8";
  ctx.beginPath();
  ctx.moveTo(4, -50); ctx.lineTo(4, -6); ctx.lineTo(38, -6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e8dcc0";
  ctx.beginPath();
  ctx.moveTo(-4, -46); ctx.lineTo(-4, -6); ctx.lineTo(-30, -6);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// The traveler: teal cloak, ember scarf, a satchel that bounces as they run.
export function drawTraveler(ctx, p, time) {
  const bob = p.moving ? Math.abs(Math.sin(time * (p.sprinting ? 13 : 9))) * 4 : Math.sin(time * 2) * 1.2;
  shadow(ctx, p.x, p.y + 4, 17, 7, 0.3);
  ctx.save();
  ctx.translate(p.x, p.y - bob);
  ctx.scale(p.face, 1);
  // Legs.
  ctx.strokeStyle = "#4a3b2c";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  const stride = p.moving ? Math.sin(time * (p.sprinting ? 13 : 9)) * 9 : 0;
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(stride, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(-stride, 0); ctx.stroke();
  // Cloak.
  ctx.fillStyle = "#2e7d7b";
  ctx.beginPath();
  ctx.moveTo(-13, -12);
  ctx.quadraticCurveTo(-16, -40, 0, -46);
  ctx.quadraticCurveTo(16, -40, 13, -12);
  ctx.quadraticCurveTo(0, -6, -13, -12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#35918e";
  ctx.beginPath();
  ctx.moveTo(-13, -12);
  ctx.quadraticCurveTo(-16, -40, 0, -46);
  ctx.quadraticCurveTo(-2, -24, -4, -9);
  ctx.closePath();
  ctx.fill();
  // Satchel.
  ctx.fillStyle = "#b5814a";
  ctx.fillRect(-17, -30 + bob * 0.4, 12, 11);
  // Head and hood.
  ctx.fillStyle = "#f2c99b";
  ctx.beginPath(); ctx.arc(2, -52, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#256663";
  ctx.beginPath();
  ctx.arc(0, -54, 12, Math.PI * 0.85, Math.PI * 2.05);
  ctx.quadraticCurveTo(12, -44, 6, -42);
  ctx.quadraticCurveTo(-8, -44, -11, -48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#33414e";
  ctx.beginPath(); ctx.arc(7, -52, 1.8, 0, Math.PI * 2); ctx.fill();
  // Ember scarf streaming behind.
  ctx.fillStyle = "#e8763a";
  ctx.beginPath();
  const flut = Math.sin(time * 7) * 3 - (p.moving ? 6 : 0);
  ctx.moveTo(-4, -44);
  ctx.quadraticCurveTo(-22, -42 + flut, -30 - (p.sprinting ? 8 : 0), -34 + flut);
  ctx.quadraticCurveTo(-18, -34, -4, -36);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawVillager(ctx, n, time) {
  const bob = n.moving ? Math.abs(Math.sin(time * 8 + n.phase)) * 3 : 0;
  shadow(ctx, n.x, n.y + 3, 14, 6, 0.28);
  ctx.save();
  ctx.translate(n.x, n.y - bob);
  ctx.scale(n.face, 1);
  ctx.fillStyle = n.color;
  ctx.beginPath();
  ctx.moveTo(-11, -8);
  ctx.quadraticCurveTo(-13, -34, 0, -40);
  ctx.quadraticCurveTo(13, -34, 11, -8);
  ctx.quadraticCurveTo(0, -3, -11, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f2c99b";
  ctx.beginPath(); ctx.arc(1, -46, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = n.hair;
  ctx.beginPath(); ctx.arc(0, -49, 9.5, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#33414e";
  ctx.beginPath(); ctx.arc(5.5, -46, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (n.questMark) {
    const bounce = Math.sin(time * 4) * 3;
    ctx.save();
    ctx.font = "bold 26px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(60,40,10,0.55)";
    ctx.fillText("!", n.x + 1.5, n.y - 66 + bounce + 1.5);
    ctx.fillStyle = "#ffd166";
    ctx.fillText("!", n.x, n.y - 66 + bounce);
    ctx.restore();
  }
}

// The dune-cart: brass boiler, big spoked wheels, a sail that catches wind.
export function drawCart(ctx, cart, time, occupied) {
  shadow(ctx, cart.x, cart.y + 8, 46, 15, 0.3);
  ctx.save();
  ctx.translate(cart.x, cart.y);
  ctx.rotate(cart.angle);
  // Wheels.
  for (const [wx, wy] of [[-26, -20], [-26, 20], [28, -20], [28, 20]]) {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(cart.wheelSpin);
    ctx.strokeStyle = "#5a4632";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 12, Math.sin(a) * 12);
      ctx.stroke();
    }
    ctx.restore();
  }
  // Hull.
  const hull = ctx.createLinearGradient(-44, 0, 44, 0);
  hull.addColorStop(0, "#a8442f");
  hull.addColorStop(0.6, "#c95f3a");
  hull.addColorStop(1, "#e07a45");
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-44, -16);
  ctx.quadraticCurveTo(30, -22, 52, -6);
  ctx.quadraticCurveTo(56, 0, 52, 6);
  ctx.quadraticCurveTo(30, 22, -44, 16);
  ctx.quadraticCurveTo(-52, 0, -44, -16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#7d3a28";
  ctx.beginPath();
  ctx.ellipse(-8, 0, 30, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  // Brass boiler and chimney puffs.
  ctx.fillStyle = "#c9a24d";
  ctx.beginPath(); ctx.arc(34, 0, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8c877";
  ctx.beginPath(); ctx.arc(30, -4, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5a4632";
  ctx.fillRect(38, -5, 12, 10);
  if (Math.abs(cart.speed) > 30) {
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    for (let i = 0; i < 3; i++) {
      const p = (time * 1.6 + i / 3) % 1;
      ctx.beginPath();
      ctx.arc(46 + p * 10, -p * 26, 4 + p * 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Wind sail.
  ctx.strokeStyle = "#6e4f33";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-30, -58); ctx.stroke();
  ctx.fillStyle = "rgba(246,236,216,0.95)";
  ctx.beginPath();
  ctx.moveTo(-30, -58);
  ctx.quadraticCurveTo(-2, -46 + Math.sin(time * 3) * 3, -6, -16);
  ctx.lineTo(-30, -14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e8763a";
  ctx.beginPath();
  ctx.moveTo(-30, -58);
  ctx.lineTo(-8, -50);
  ctx.lineTo(-30, -42);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  if (occupied) {
    // Driver's head and scarf above the hull.
    ctx.save();
    ctx.translate(cart.x - Math.cos(cart.angle) * 8, cart.y - Math.sin(cart.angle) * 8 - 16);
    ctx.fillStyle = "#f2c99b";
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#256663";
    ctx.beginPath(); ctx.arc(-1, -2, 11.5, Math.PI * 0.85, Math.PI * 2.05); ctx.fill();
    ctx.fillStyle = "#e8763a";
    ctx.beginPath();
    ctx.moveTo(-6, 6);
    ctx.quadraticCurveTo(-30, 8 + Math.sin(time * 8) * 4, -42, 14);
    ctx.quadraticCurveTo(-24, 16, -6, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

export function drawShard(ctx, s, time) {
  if (s.taken) return;
  const bob = Math.sin(time * 2.4 + s.x) * 6;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const g = ctx.createRadialGradient(s.x, s.y - 26 + bob, 2, s.x, s.y - 26 + bob, 62);
  g.addColorStop(0, "rgba(255,209,102,0.75)");
  g.addColorStop(1, "rgba(255,209,102,0)");
  ctx.fillStyle = g;
  ctx.fillRect(s.x - 62, s.y - 88 + bob, 124, 124);
  ctx.restore();
  ctx.save();
  ctx.translate(s.x, s.y - 26 + bob);
  ctx.rotate(Math.sin(time * 1.8 + s.x) * 0.25);
  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.moveTo(0, -24); ctx.lineTo(11, 0); ctx.lineTo(0, 24); ctx.lineTo(-11, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff3cf";
  ctx.beginPath();
  ctx.moveTo(0, -24); ctx.lineTo(6, 0); ctx.lineTo(0, 24); ctx.lineTo(-3, 0);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawCoin(ctx, c, time) {
  if (c.taken) return;
  const bob = Math.sin(time * 3 + c.p) * 3;
  const squish = Math.abs(Math.cos(time * 2.6 + c.p));
  ctx.save();
  ctx.translate(c.x, c.y - 12 + bob);
  ctx.scale(0.35 + squish * 0.65, 1);
  ctx.fillStyle = "#f4b942";
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#c98a2d";
  ctx.font = "bold 9px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("e", 0, 3.5);
  ctx.restore();
}

export function drawBeacon(ctx, b, time) {
  shadow(ctx, b.x, b.y + 6, 26, 9);
  ctx.fillStyle = "#7d8a94";
  ctx.fillRect(b.x - 13, b.y - 58, 26, 62);
  ctx.fillStyle = "#98a5af";
  ctx.fillRect(b.x - 13, b.y - 58, 10, 62);
  ctx.fillStyle = "#5a4632";
  ctx.beginPath();
  ctx.moveTo(b.x - 19, b.y - 58);
  ctx.lineTo(b.x, b.y - 78);
  ctx.lineTo(b.x + 19, b.y - 58);
  ctx.closePath();
  ctx.fill();
  if (b.lit) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(b.x, b.y - 66, 4, b.x, b.y - 66, 130);
    g.addColorStop(0, "rgba(255,184,77,0.8)");
    g.addColorStop(1, "rgba(255,184,77,0)");
    ctx.fillStyle = g;
    ctx.fillRect(b.x - 130, b.y - 196, 260, 260);
    ctx.restore();
    ctx.fillStyle = "#ffb84d";
    ctx.beginPath();
    const flick = Math.sin(time * 9 + b.x) * 2;
    ctx.moveTo(b.x - 9, b.y - 60);
    ctx.quadraticCurveTo(b.x + flick, b.y - 92, b.x + 9, b.y - 60);
    ctx.quadraticCurveTo(b.x, b.y - 52, b.x - 9, b.y - 60);
    ctx.fill();
    ctx.fillStyle = "#fff3cf";
    ctx.beginPath(); ctx.arc(b.x, b.y - 64, 5, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = "#33414e";
    ctx.fillRect(b.x - 7, b.y - 72, 14, 14);
  }
}
