// Emberfall Vale — everyone and everything that moves or glows: the lantern-bearer,
// townsfolk, cinder-carts, shrine lanterns, starshards and the vale's wildlife.

export function drawCharacter(ctx, x, y, opts) {
  const { coat = "#2e7f86", trim = "#ffd98a", face = 1, walk = 0, scale = 1, lantern = true } = opts;
  const bob = Math.abs(Math.sin(walk)) * 4;
  const legSwing = Math.sin(walk) * 13;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * face, scale);
  ctx.fillStyle = "rgba(0,0,0,0.26)";
  ctx.beginPath(); ctx.ellipse(4, 4, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
  // legs and boots
  ctx.strokeStyle = "#4a3826"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-6, -26 - bob); ctx.lineTo(-6 + legSwing, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(7, -26 - bob); ctx.lineTo(7 - legSwing, -2); ctx.stroke();
  // coat with a swinging hem
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-17, -24 - bob);
  ctx.quadraticCurveTo(-20, -66 - bob, -8, -78 - bob);
  ctx.lineTo(12, -78 - bob);
  ctx.quadraticCurveTo(21, -64 - bob, 18, -24 - bob);
  ctx.quadraticCurveTo(0, -15 - bob, -17, -24 - bob);
  ctx.fill();
  ctx.fillStyle = trim;
  ctx.fillRect(-17, -34 - bob, 35, 6);
  // scarf trailing behind
  ctx.fillStyle = "#e4572e";
  ctx.beginPath();
  ctx.moveTo(-4, -76 - bob);
  ctx.quadraticCurveTo(-34, -70 - bob + Math.sin(walk * 0.7) * 5, -40, -48 - bob);
  ctx.quadraticCurveTo(-22, -54 - bob, -2, -62 - bob);
  ctx.closePath(); ctx.fill();
  // head, hair and cap
  ctx.fillStyle = "#f2c79b";
  ctx.beginPath(); ctx.arc(2, -92 - bob, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5a3a22";
  ctx.beginPath(); ctx.arc(0, -98 - bob, 15.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillStyle = trim;
  ctx.fillRect(-14, -106 - bob, 32, 7);
  ctx.fillStyle = "#33302a";
  ctx.beginPath(); ctx.arc(9, -92 - bob, 2.4, 0, Math.PI * 2); ctx.fill();
  // arm reaching to the lantern
  ctx.strokeStyle = coat; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(12, -68 - bob); ctx.lineTo(30, -48 - bob); ctx.stroke();
  if (lantern) drawLantern(ctx, 36, -38 - bob, walk);
  ctx.restore();
}

function drawLantern(ctx, x, y, time) {
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 62);
  glow.addColorStop(0, "rgba(255,190,90,0.55)");
  glow.addColorStop(1, "rgba(255,150,50,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, 62, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#4a3826"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 8, y - 12); ctx.lineTo(x, y - 22); ctx.lineTo(x + 8, y - 12); ctx.stroke();
  ctx.fillStyle = "#ffca6a";
  ctx.fillRect(x - 9, y - 12, 18, 24);
  ctx.fillStyle = "#fff3cf";
  const flicker = 5 + Math.sin(time * 9) * 1.4;
  ctx.beginPath(); ctx.ellipse(x, y, flicker * 0.62, flicker, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#6b4a2c"; ctx.lineWidth = 2.5;
  ctx.strokeRect(x - 9, y - 12, 18, 24);
}

export function drawNpc(ctx, npc, time) {
  const bob = Math.sin(time * 2 + npc.x) * 1.6;
  drawCharacter(ctx, npc.x, npc.y + bob, {
    coat: npc.color, trim: "#f3e7cf", face: npc.face || 1,
    walk: npc.moving ? time * 8 : 0, scale: 0.94, lantern: false,
  });
  ctx.save();
  ctx.font = "bold 16px Georgia, serif"; ctx.textAlign = "center";
  ctx.lineWidth = 4; ctx.strokeStyle = "rgba(30,20,10,0.75)";
  ctx.strokeText(npc.name, npc.x, npc.y - 122);
  ctx.fillStyle = "#fff3d6"; ctx.fillText(npc.name, npc.x, npc.y - 122);
  ctx.restore();
}

export function drawCart(ctx, cart, time, occupied) {
  ctx.save();
  ctx.translate(cart.x, cart.y);
  ctx.rotate(cart.angle);
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath(); ctx.ellipse(6, 16, 74, 24, 0, 0, Math.PI * 2); ctx.fill();
  // wheels with spokes
  for (const [wx, wy] of [[-44, 26], [44, 26], [-44, -26], [44, -26]]) {
    ctx.fillStyle = "#3a2c1e";
    ctx.beginPath(); ctx.arc(wx, wy, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 3.5;
    const spin = occupied ? time * 7 : 0.6;
    for (let i = 0; i < 3; i++) {
      const a = spin + (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(wx - Math.cos(a) * 14, wy - Math.sin(a) * 14);
      ctx.lineTo(wx + Math.cos(a) * 14, wy + Math.sin(a) * 14);
      ctx.stroke();
    }
  }
  // wooden bed, ember stove and canopy
  ctx.fillStyle = "#8a5f36";
  ctx.fillRect(-66, -34, 132, 68);
  ctx.fillStyle = "#a57644";
  ctx.fillRect(-66, -34, 132, 12); ctx.fillRect(-66, 22, 132, 12);
  ctx.fillStyle = "#b84a32";
  ctx.beginPath();
  ctx.moveTo(-58, -30); ctx.quadraticCurveTo(0, -78, 58, -30);
  ctx.lineTo(58, -16); ctx.quadraticCurveTo(0, -58, -58, -16);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd98a";
  ctx.fillRect(-58, -20, 116, 5);
  // glowing cinder stove at the back
  const glow = ctx.createRadialGradient(-52, 0, 2, -52, 0, 44);
  glow.addColorStop(0, "rgba(255,160,60,0.8)"); glow.addColorStop(1, "rgba(255,120,40,0)");
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(-52, 0, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#4a4a4a"; ctx.fillRect(-64, -14, 24, 28);
  ctx.fillStyle = "#ffb35c"; ctx.fillRect(-60, -8, 16, 16);
  // driver lanterns at the front
  drawLantern(ctx, 74, -24, time);
  drawLantern(ctx, 74, 24, time + 2);
  ctx.restore();
}

export function drawShrine(ctx, shrine, lit, time) {
  const { x, y } = shrine;
  ctx.fillStyle = "rgba(0,0,0,0.24)";
  ctx.beginPath(); ctx.ellipse(x + 8, y + 12, 52, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#8a7d6c";
  ctx.fillRect(x - 40, y - 8, 80, 20);
  ctx.fillRect(x - 30, y - 30, 60, 24);
  ctx.fillRect(x - 9, y - 96, 18, 68);
  ctx.fillStyle = "#6f6355";
  ctx.beginPath(); ctx.moveTo(x - 34, y - 118); ctx.lineTo(x, y - 152); ctx.lineTo(x + 34, y - 118); ctx.closePath(); ctx.fill();
  if (lit) {
    const pulse = 1 + Math.sin(time * 2.6) * 0.08;
    const glow = ctx.createRadialGradient(x, y - 104, 4, x, y - 104, 150 * pulse);
    glow.addColorStop(0, "rgba(255,200,100,0.65)"); glow.addColorStop(1, "rgba(255,150,50,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 104, 150 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffca6a"; ctx.fillRect(x - 15, y - 122, 30, 36);
    ctx.fillStyle = "#fff7dd";
    ctx.beginPath(); ctx.ellipse(x, y - 104, 8, 13, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = "#5c554b"; ctx.fillRect(x - 15, y - 122, 30, 36);
    ctx.fillStyle = "#8fa3ad";
    ctx.font = "bold 26px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("?", x, y - 96);
  }
  ctx.strokeStyle = "#4a3826"; ctx.lineWidth = 3;
  ctx.strokeRect(x - 15, y - 122, 30, 36);
  ctx.save();
  ctx.font = "bold 17px Georgia, serif"; ctx.textAlign = "center";
  ctx.lineWidth = 4; ctx.strokeStyle = "rgba(30,20,10,0.75)";
  ctx.strokeText(shrine.name, x, y + 40);
  ctx.fillStyle = lit ? "#ffd98a" : "#e8e2d2";
  ctx.fillText(shrine.name, x, y + 40);
  ctx.restore();
}

export function drawShard(ctx, shard, time) {
  const y = shard.y - 26 + Math.sin(time * 2.2 + shard.x) * 6;
  const glow = ctx.createRadialGradient(shard.x, y, 2, shard.x, y, 46);
  glow.addColorStop(0, "rgba(150,220,255,0.6)"); glow.addColorStop(1, "rgba(120,190,255,0)");
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(shard.x, y, 46, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(shard.x, y);
  ctx.rotate(Math.sin(time * 1.6 + shard.x) * 0.25);
  ctx.fillStyle = "#bfe9ff";
  ctx.beginPath();
  ctx.moveTo(0, -24); ctx.lineTo(11, 0); ctx.lineTo(0, 24); ctx.lineTo(-11, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(11, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function makeWildlife() {
  const deer = [];
  const spots = [[900, 1900], [1150, 1350], [2600, 1500], [3200, 2400], [700, 2400], [2300, 1050]];
  for (const [x, y] of spots) deer.push({ x, y, homeX: x, homeY: y, angle: Math.random() * 6.28, t: Math.random() * 9 });
  const birds = [];
  for (let i = 0; i < 14; i++) birds.push({ x: Math.random() * 4800, y: Math.random() * 1600, s: 0.7 + Math.random() * 0.7, t: Math.random() * 9 });
  return { deer, birds };
}

export function updateWildlife(wild, dt, time, player) {
  for (const d of wild.deer) {
    d.t += dt;
    const flee = Math.hypot(player.x - d.x, player.y - d.y) < 240;
    if (flee) d.angle = Math.atan2(d.y - player.y, d.x - player.x);
    else if (Math.sin(d.t * 0.35) > 0.92) d.angle += (Math.random() - 0.5) * 1.6;
    const speed = flee ? 230 : 42;
    d.x += Math.cos(d.angle) * speed * dt;
    d.y += Math.sin(d.angle) * speed * dt;
    if (Math.hypot(d.x - d.homeX, d.y - d.homeY) > 620) d.angle = Math.atan2(d.homeY - d.y, d.homeX - d.x);
  }
  for (const b of wild.birds) {
    b.t += dt;
    b.x += (46 + b.s * 30) * dt;
    b.y += Math.sin(b.t * 0.8) * 22 * dt;
    if (b.x > 4950) { b.x = -150; b.y = 200 + Math.random() * 1500; }
  }
}

export function drawWildlife(ctx, wild, cam, time) {
  for (const d of wild.deer) {
    if (d.x < cam.x - 120 || d.x > cam.x + cam.w + 120 || d.y < cam.y - 120 || d.y > cam.y + cam.h + 120) continue;
    const face = Math.cos(d.angle) >= 0 ? 1 : -1;
    const hop = Math.abs(Math.sin(time * 6 + d.t)) * 5;
    ctx.save(); ctx.translate(d.x, d.y - hop); ctx.scale(face, 1);
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath(); ctx.ellipse(0, 16 + hop, 34, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#8a6238"; ctx.lineWidth = 6; ctx.lineCap = "round";
    for (const lx of [-20, -10, 16, 26]) {
      ctx.beginPath(); ctx.moveTo(lx, 2); ctx.lineTo(lx + Math.sin(time * 7 + lx) * 7, 22); ctx.stroke();
    }
    ctx.fillStyle = "#b07f45";
    ctx.beginPath(); ctx.ellipse(0, -12, 36, 19, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f3e7cf";
    for (const [sx, sy] of [[-16, -18], [2, -10], [14, -20]]) {
      ctx.beginPath(); ctx.arc(sx, sy, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = "#b07f45"; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(28, -18); ctx.lineTo(44, -40); ctx.stroke();
    ctx.fillStyle = "#c08d4f";
    ctx.beginPath(); ctx.ellipse(50, -44, 14, 9, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#e8dcc0"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(44, -52); ctx.lineTo(38, -72); ctx.moveTo(40, -62); ctx.lineTo(30, -68); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(52, -52); ctx.lineTo(52, -74); ctx.moveTo(52, -64); ctx.lineTo(62, -72); ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = "rgba(40,36,44,0.8)"; ctx.lineWidth = 3; ctx.lineCap = "round";
  for (const b of wild.birds) {
    if (b.x < cam.x - 80 || b.x > cam.x + cam.w + 80 || b.y < cam.y - 80 || b.y > cam.y + cam.h + 80) continue;
    const flap = Math.sin(time * 9 + b.t * 7) * 8 * b.s;
    ctx.beginPath();
    ctx.moveTo(b.x - 15 * b.s, b.y + flap);
    ctx.quadraticCurveTo(b.x, b.y - 5 * b.s, b.x + 15 * b.s, b.y + flap);
    ctx.stroke();
  }
}
