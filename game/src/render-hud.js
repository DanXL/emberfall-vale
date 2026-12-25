// render-hud.js — every panel the player reads: title banner with the
// game's scope, quest tracker with the chain, shard/lantern/quest/level
// counters, district + clock pill, vehicle speedometer, stamina, dialogue,
// upgrade shop and help. Big type, dark panels, gold borders: readable
// even when the whole screen is shrunk to a thumbnail.

import { UPGRADES, districtAt } from "./world-data.js";
import { QUEST_CHAIN, currentQuest, questProgressText } from "./quests.js";
import { VIEW, roundRect } from "./render-world.js";

const PANEL = "rgba(13,20,43,0.92)";
const GOLD = "#ffd94d";
const INK = "#ffffff";

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
}

function text(ctx, str, x, y, size, color = INK, align = "left", weight = 900) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

export function drawHud(ctx, state, now) {
  drawTitleBanner(ctx);
  drawQuestTracker(ctx, state);
  drawCounters(ctx, state);
  drawDistrictPill(ctx, state);
  drawBottomBar(ctx, state);
  if (state.dialogue) drawDialogue(ctx, state);
  if (state.showUpgrades) drawUpgradeShop(ctx, state);
  if (state.showHelp) drawHelp(ctx);
  if (state.banner && now < state.bannerUntil) drawBannerToast(ctx, state.banner);
  if (state.prompt) drawPrompt(ctx, state.prompt, now);
}

function drawTitleBanner(ctx) {
  panel(ctx, 14, 12, 566, 70);
  text(ctx, "🔥 EMBERFALL VALE", 32, 38, 31, GOLD);
  text(ctx, "6 districts · 9 quests · cart & boat · 24 shards · day/night", 32, 66, 17.5, "#cfe3ff", "left", 800);
}

function drawQuestTracker(ctx, state) {
  const quest = currentQuest(state);
  panel(ctx, 14, 92, 392, 168);
  text(ctx, `📜 QUEST ${Math.min(state.questIndex + 1, 9)}/9`, 32, 118, 22, GOLD);
  text(ctx, `${state.questIndex} done ✔`, 388, 118, 18, "#a7f3a0", "right");
  wrapText(ctx, questProgressText(state), 32, 148, 356, 23, "#ffffff");
  if (quest) {
    const dist = Math.round(Math.hypot(quest.x - state.player.x, quest.y - state.player.y) / 10);
    text(ctx, `◆ golden route · ${dist}m · reward +${quest.reward} shards`, 32, 196, 16.5, "#ffcf6e", "left", 800);
    const next = QUEST_CHAIN[state.questIndex + 1];
    if (next) text(ctx, `Next: ${next.title}`, 32, 222, 16.5, "#9fb2cc", "left", 700);
  }
  // Chain progress bar: nine segments, filled as quests complete.
  for (let i = 0; i < 9; i += 1) {
    ctx.fillStyle = i < state.questIndex ? "#57d95e" : i === state.questIndex ? GOLD : "#3a4666";
    roundRect(ctx, 32 + i * 40, 238, 34, 12, 6);
    ctx.fill();
  }
}

function drawCounters(ctx, state) {
  const x = 902;
  panel(ctx, x, 12, 364, 168);
  const lit = state.lanterns.filter((l) => l.lit).length;
  const cells = [
    ["◆ SHARDS", `${state.shards}/24`, "#7deeff"],
    ["🔥 LANTERNS", `${lit}/7`, "#ffb703"],
    ["📜 QUESTS", `${state.questIndex}/9`, "#a7f3a0"],
    ["⭐ LEVEL", `${state.level}`, "#ffffff"],
  ];
  cells.forEach(([label, value, color], i) => {
    const cx = x + 18 + (i % 2) * 178;
    const cy = 40 + Math.floor(i / 2) * 46;
    text(ctx, label, cx, cy - 11, 15, "#9fb2cc");
    text(ctx, value, cx, cy + 13, 27, color);
  });
  // Upgrade icons row: owned ones glow, locked ones wait.
  const icons = { boots: "🥾", lantern: "🏮", turbo: "🚀", sail: "⛵" };
  UPGRADES.forEach((up, i) => {
    const owned = state.upgrades[up.id];
    const cx = x + 18 + i * 62;
    ctx.fillStyle = owned ? "rgba(255,185,3,0.32)" : "rgba(255,255,255,0.08)";
    roundRect(ctx, cx, 134, 54, 34, 9);
    ctx.fill();
    ctx.strokeStyle = owned ? GOLD : "#3a4666";
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, icons[up.id], cx + 27, 152, 20, INK, "center");
  });
  text(ctx, "U = upgrades", x + 346, 152, 15, "#9fb2cc", "right", 800);
}

function drawDistrictPill(ctx, state) {
  const district = districtAt(state.player.x, state.player.y);
  const hour = Math.floor(state.clock);
  const minute = Math.floor((state.clock - hour) * 60);
  const clockText = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  const phase = state.clock >= 20 || state.clock < 5 ? "🌙 NIGHT" : state.clock >= 17.5 ? "🌇 DUSK" : "☀ DAY";
  panel(ctx, 592, 12, 298, 70);
  text(ctx, `${district.icon} ${district.name}`, 741, 38, 21, "#ffffff", "center");
  text(ctx, `${phase} · ${clockText} · lanterns glow at night`, 741, 64, 15.5, "#ffcf6e", "center", 800);
}

function drawBottomBar(ctx, state) {
  const y = VIEW.h - 52;
  ctx.fillStyle = PANEL;
  ctx.fillRect(0, y, VIEW.w, 52);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, y, VIEW.w, 3);
  text(ctx, "WASD walk · Shift run · E talk/light · F cart/boat · M map · U upgrades · H help", 18, y + 27, 17.5, "#dbe7ff", "left", 800);
  // Vehicle / travel mode + live speedometer.
  const mode = state.player.mode;
  const modeText = mode === "cart" ? "🛒 CINDER-CART" : mode === "boat" ? "⛵ RIVER BOAT" : "🚶 ON FOOT";
  const kmh = Math.round(state.player.speedNow / 6);
  panel(ctx, 852, y - 58, 412, 50);
  text(ctx, modeText, 872, y - 33, 21, mode === "foot" ? "#ffffff" : GOLD);
  text(ctx, `${kmh} km/h`, 1246, y - 33, 24, "#7deeff", "right");
  // Stamina bar on its own dark pill so world art never swallows it.
  panel(ctx, 10, y - 60, 330, 52);
  text(ctx, "⚡", 26, y - 33, 20, GOLD);
  ctx.fillStyle = "#3a4666";
  roundRect(ctx, 46, y - 44, 188, 20, 10);
  ctx.fill();
  ctx.fillStyle = state.player.stamina > 25 ? "#57d95e" : "#ff5d5d";
  roundRect(ctx, 46, y - 44, Math.max(14, 188 * (state.player.stamina / 100)), 20, 10);
  ctx.fill();
  text(ctx, "STAMINA", 242, y - 33, 15, "#ffffff", "left", 800);
}

function drawDialogue(ctx, state) {
  const { name, role, line } = state.dialogue;
  panel(ctx, 14, VIEW.h - 196, 640, 128);
  ctx.fillStyle = "#b03a5b";
  ctx.beginPath();
  ctx.arc(66, VIEW.h - 150, 34, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, "💬", 66, VIEW.h - 148, 32, INK, "center");
  text(ctx, `${name} · ${role}`, 118, VIEW.h - 168, 23, GOLD);
  wrapText(ctx, `“${line}”`, 118, VIEW.h - 136, 512, 20, "#ffffff", 700);
  text(ctx, "E / Esc — close", 636, VIEW.h - 84, 15, "#9fb2cc", "right", 800);
}

function drawUpgradeShop(ctx, state) {
  const x = 392;
  const y = 150;
  panel(ctx, x, y, 496, 330);
  text(ctx, "⬆ UPGRADES — spend glow shards ◆", x + 28, y + 40, 25, GOLD);
  text(ctx, `You hold ${state.shards} shards`, x + 28, y + 72, 18, "#7deeff", "left", 800);
  const icons = { boots: "🥾", lantern: "🏮", turbo: "🚀", sail: "⛵" };
  UPGRADES.forEach((up, i) => {
    const cy = y + 112 + i * 52;
    const owned = state.upgrades[up.id];
    const afford = state.shards >= up.cost;
    ctx.fillStyle = owned ? "rgba(87,217,94,0.2)" : "rgba(255,255,255,0.07)";
    roundRect(ctx, x + 22, cy - 22, 452, 46, 12);
    ctx.fill();
    text(ctx, `${icons[up.id]} ${i + 1}. ${up.name}`, x + 38, cy, 21, owned ? "#a7f3a0" : "#ffffff");
    text(ctx, up.desc, x + 252, cy, 16.5, "#cfe3ff", "left", 700);
    text(ctx, owned ? "OWNED ✔" : `◆ ${up.cost}`, x + 458, cy, 19, owned ? "#a7f3a0" : afford ? GOLD : "#ff8a8a", "right");
  });
  text(ctx, "Press 1–4 to buy · U / Esc to close", x + 28, y + 306, 16.5, "#9fb2cc", "left", 800);
}

function drawHelp(ctx) {
  ctx.fillStyle = "rgba(8,12,30,0.66)";
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, 290, 96, 700, 520);
  text(ctx, "🔥 EMBERFALL VALE — HOW TO PLAY", 640, 142, 29, GOLD, "center");
  const rows = [
    ["WASD / arrows", "walk the vale (Shift = run, drains stamina)"],
    ["Mouse click", "stride to that spot · click map to set a waypoint"],
    ["E", "talk to townsfolk · light a shrine lantern"],
    ["F", "ride the cinder-cart / sail the river boat"],
    ["M", "full map: 6 districts, 8 landmarks, quest route"],
    ["U then 1–4", "buy 4 upgrades with glow shards"],
    ["T", "let time flow faster — day, dusk, night"],
    ["Goal", "finish 9 quests, light 7 lanterns, find 24 shards"],
  ];
  rows.forEach(([key, desc], i) => {
    const cy = 196 + i * 46;
    text(ctx, key, 340, cy, 20, "#7deeff");
    text(ctx, desc, 540, cy, 19, "#ffffff", "left", 700);
  });
  text(ctx, "H / Esc — close", 640, 586, 17, "#9fb2cc", "center", 800);
}

function drawBannerToast(ctx, banner) {
  // Toast lives in the free slot between quest tracker and counters,
  // never over the player at screen centre.
  let size = 22;
  ctx.font = `900 ${size}px "Trebuchet MS", sans-serif`;
  while (ctx.measureText(banner).width > 430 && size > 15) {
    size -= 1;
    ctx.font = `900 ${size}px "Trebuchet MS", sans-serif`;
  }
  const w = ctx.measureText(banner).width + 44;
  panel(ctx, 655 - w / 2, 94, w, 50);
  text(ctx, banner, 655, 120, size, "#ffe27a", "center");
}

function drawPrompt(ctx, prompt, now) {
  const bob = Math.sin(now / 300) * 3;
  ctx.font = `900 21px "Trebuchet MS", sans-serif`;
  const w = ctx.measureText(prompt).width + 48;
  panel(ctx, (VIEW.w - w) / 2, VIEW.h - 132 + bob, w, 48);
  text(ctx, prompt, VIEW.w / 2, VIEW.h - 107 + bob, 21, "#ffffff", "center");
}

function wrapText(ctx, str, x, y, maxWidth, size, color, weight = 900) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const words = str.split(" ");
  let line = "";
  let cy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += size + 7;
    } else {
      line = trial;
    }
  }
  if (line) ctx.fillText(line, x, cy);
  return cy;
}
