// Emberfall Vale: one hand-placed valley, generated dressing, a road graph
// that ties every landmark together so the whole map can be crossed on foot
// or by dune-cart.
import { makeRng, range, pick, dist } from "./rng.js";

export const WORLD_W = 3600;
export const WORLD_H = 2600;

// The river snakes north to south; two stone bridges carry the roads over it.
export function riverX(y) {
  return 1980 + Math.sin(y / 420) * 190 + Math.sin(y / 173) * 60;
}
export const BRIDGES = [
  { y: 760, half: 64 },
  { y: 1680, half: 64 },
];
export function inRiver(x, y) {
  if (y > 2260) return false; // river meets the southern sea
  const half = 74;
  if (Math.abs(x - riverX(y)) > half) return false;
  for (const b of BRIDGES) if (Math.abs(y - b.y) < b.half) return false;
  return true;
}
export function inSea(x, y) {
  const shore = 2240 + Math.sin(x / 520) * 90 + Math.sin(x / 211) * 34;
  return y > shore;
}
export const LAKE = { x: 2960, y: 1960, rx: 330, ry: 215 };
export function inLake(x, y) {
  const dx = (x - LAKE.x) / LAKE.rx;
  const dy = (y - LAKE.y) / LAKE.ry;
  return dx * dx + dy * dy < 1;
}
export function isWater(x, y) {
  return inRiver(x, y) || inSea(x, y) || inLake(x, y);
}

// Six districts, each with its own palette, landmark and reason to travel.
export const DISTRICTS = [
  { id: "market", name: "Emberfall Market", x: 1420, y: 1280, r: 430, tint: "#8fbf6a" },
  { id: "harbor", name: "Gullhaven Harbor", x: 620, y: 1980, r: 430, tint: "#7fb069" },
  { id: "windmill", name: "Wheatmere Fields", x: 640, y: 620, r: 470, tint: "#c9c25e" },
  { id: "observatory", name: "Starwatch Observatory", x: 2920, y: 560, r: 460, tint: "#7fae7a" },
  { id: "pinewood", name: "Pinewood & Crystal Hollow", x: 2820, y: 1330, r: 500, tint: "#5d9463" },
  { id: "keep", name: "Sunspire Keep", x: 1560, y: 430, r: 420, tint: "#93b96d" },
];

export const LANDMARKS = [
  { id: "market", name: "Emberfall Market", x: 1420, y: 1210, kind: "market" },
  { id: "lighthouse", name: "Gullhaven Light", x: 430, y: 2140, kind: "lighthouse" },
  { id: "harbor", name: "Gullhaven Harbor", x: 700, y: 2030, kind: "harbor" },
  { id: "windmill", name: "Wheatmere Windmill", x: 620, y: 560, kind: "windmill" },
  { id: "observatory", name: "Starwatch Observatory", x: 2920, y: 500, kind: "observatory" },
  { id: "crystal", name: "Crystal Hollow", x: 3010, y: 1420, kind: "crystal" },
  { id: "keep", name: "Sunspire Keep", x: 1560, y: 380, kind: "keep" },
  { id: "lake", name: "Mirror Lake", x: 2960, y: 1960, kind: "lake" },
];

// Road graph nodes double as route waypoints for the dotted quest route.
export const NODES = {
  market: { x: 1420, y: 1280 },
  westFork: { x: 1010, y: 1150 },
  harbor: { x: 700, y: 1980 },
  lighthouse: { x: 470, y: 2110 },
  windmill: { x: 640, y: 700 },
  northFork: { x: 1180, y: 700 },
  keep: { x: 1560, y: 500 },
  bridgeNorthW: { x: riverX(760) - 170, y: 760 },
  bridgeNorthE: { x: riverX(760) + 170, y: 760 },
  observatory: { x: 2920, y: 640 },
  eastFork: { x: 2520, y: 1080 },
  crystal: { x: 2960, y: 1440 },
  bridgeSouthW: { x: riverX(1680) - 170, y: 1680 },
  bridgeSouthE: { x: riverX(1680) + 170, y: 1680 },
  lake: { x: 2680, y: 1980 },
  southFork: { x: 1420, y: 1830 },
};
export const EDGES = [
  ["market", "westFork"], ["westFork", "harbor"], ["harbor", "lighthouse"],
  ["westFork", "windmill"], ["windmill", "northFork"], ["northFork", "keep"],
  ["northFork", "market"], ["keep", "bridgeNorthW"], ["bridgeNorthW", "bridgeNorthE"],
  ["bridgeNorthE", "observatory"], ["bridgeNorthE", "eastFork"],
  ["eastFork", "crystal"], ["eastFork", "bridgeSouthE"], ["bridgeSouthE", "bridgeSouthW"],
  ["bridgeSouthW", "southFork"], ["southFork", "market"], ["southFork", "harbor"],
  ["bridgeSouthE", "lake"], ["lake", "crystal"], ["observatory", "eastFork"],
];

// Shortest route over the road graph (Dijkstra), returned as world points.
export function findRoute(fromX, fromY, toX, toY) {
  const names = Object.keys(NODES);
  const nearest = (x, y) =>
    names.reduce((best, n) =>
      dist(x, y, NODES[n].x, NODES[n].y) < dist(x, y, NODES[best].x, NODES[best].y) ? n : best);
  const start = nearest(fromX, fromY);
  const goal = nearest(toX, toY);
  const cost = { [start]: 0 };
  const prev = {};
  const open = new Set(names);
  while (open.size) {
    let cur = null;
    for (const n of open) if (cur === null || (cost[n] ?? 1e9) < (cost[cur] ?? 1e9)) cur = n;
    if (cur === goal || cost[cur] === undefined) break;
    open.delete(cur);
    for (const [a, b] of EDGES) {
      const next = a === cur ? b : b === cur ? a : null;
      if (!next || !open.has(next)) continue;
      const c = cost[cur] + dist(NODES[cur].x, NODES[cur].y, NODES[next].x, NODES[next].y);
      if (c < (cost[next] ?? 1e9)) { cost[next] = c; prev[next] = cur; }
    }
  }
  const path = [];
  let cur = goal;
  while (cur) { path.unshift(NODES[cur]); cur = prev[cur]; }
  return [{ x: fromX, y: fromY }, ...path, { x: toX, y: toY }];
}

const ROOFS = ["#b5533c", "#c96f4a", "#8a5a44", "#a8442f", "#d08a4e", "#7d6a9c"];
const WALLS = ["#f2e3c6", "#ecd9b8", "#f6ecd8", "#e8d3ae", "#efe0c0"];

function houseCluster(rng, cx, cy, count, spread) {
  const houses = [];
  for (let i = 0; i < count; i++) {
    const a = rng() * Math.PI * 2;
    const r = 60 + rng() * spread;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r * 0.78;
    if (isWater(x, y)) continue;
    houses.push({
      x, y, w: range(rng, 64, 104), h: range(rng, 52, 78),
      roof: pick(rng, ROOFS), wall: pick(rng, WALLS), flip: rng() < 0.5,
    });
  }
  return houses;
}

export function buildWorld() {
  const rng = makeRng(20261224);
  const houses = [
    ...houseCluster(rng, 1420, 1280, 16, 300),   // market town
    ...houseCluster(rng, 720, 1990, 9, 230),     // harbor village
    ...houseCluster(rng, 760, 760, 6, 210),      // farmsteads
    ...houseCluster(rng, 2760, 700, 5, 200),     // observatory hamlet
    ...houseCluster(rng, 1560, 560, 5, 190),     // keep village
  ];
  const trees = [];
  for (let i = 0; i < 900; i++) {
    const x = range(rng, 40, WORLD_W - 40);
    const y = range(rng, 40, WORLD_H - 40);
    if (isWater(x, y)) continue;
    const pineBias = x > 2300 && y > 900 ? 0.85 : 0.3;
    const nearTown = DISTRICTS.some((d) => dist(x, y, d.x, d.y) < d.r * 0.55);
    if (nearTown && rng() < 0.75) continue;
    trees.push({ x, y, s: range(rng, 0.75, 1.45), pine: rng() < pineBias, hue: rng() });
  }
  const rocks = [];
  for (let i = 0; i < 130; i++) {
    const x = range(rng, 40, WORLD_W - 40);
    const y = range(rng, 40, WORLD_H - 40);
    if (!isWater(x, y)) rocks.push({ x, y, s: range(rng, 0.6, 1.6), a: rng() * Math.PI });
  }
  const flowers = [];
  for (let i = 0; i < 1400; i++) {
    const x = range(rng, 30, WORLD_W - 30);
    const y = range(rng, 30, WORLD_H - 30);
    if (!isWater(x, y)) flowers.push({ x, y, c: pick(rng, ["#ffd166", "#ef476f", "#f8f4ec", "#c77dff", "#ff9e6d"]) });
  }
  const wheat = [];
  for (let i = 0; i < 500; i++) {
    const x = 640 + range(rng, -430, 430);
    const y = 640 + range(rng, -330, 330);
    if (!isWater(x, y)) wheat.push({ x, y, p: rng() * Math.PI * 2 });
  }
  const coins = [];
  for (const [a, b] of EDGES) {
    for (let t = 0.18; t < 0.95; t += 0.16) {
      if (rng() < 0.45) continue;
      const x = NODES[a].x + (NODES[b].x - NODES[a].x) * t + range(rng, -26, 26);
      const y = NODES[a].y + (NODES[b].y - NODES[a].y) * t + range(rng, -26, 26);
      if (!isWater(x, y)) coins.push({ x, y, taken: false, p: rng() * Math.PI * 2 });
    }
  }
  const boats = [
    { x: 560, y: 2190, a: 0.4, c: "#c96f4a" },
    { x: 830, y: 2240, a: -0.3, c: "#4a7dc9" },
    { x: 1060, y: 2180, a: 0.9, c: "#58a05c" },
    { x: 2920, y: 1980, a: 0.2, c: "#b5533c" },
  ];
  return { houses, trees, rocks, flowers, wheat, coins, boats };
}

// Solid circles the player and cart cannot walk through.
export function colliders(world) {
  const list = world.houses.map((h) => ({ x: h.x, y: h.y + 6, r: h.w * 0.42 }));
  for (const lm of LANDMARKS) {
    if (lm.kind === "lighthouse") list.push({ x: lm.x, y: lm.y, r: 44 });
    if (lm.kind === "windmill") list.push({ x: lm.x, y: lm.y, r: 48 });
    if (lm.kind === "observatory") list.push({ x: lm.x, y: lm.y, r: 92 });
    if (lm.kind === "keep") list.push({ x: lm.x, y: lm.y + 30, r: 120 });
    if (lm.kind === "crystal") list.push({ x: lm.x, y: lm.y, r: 70 });
  }
  return list;
}
