// Emberfall Vale — the world itself: regions, landmarks, roads, townsfolk and treasures.
// Everything is placed by hand or by a seeded scatter, so the vale is the same every visit.

export const WORLD = { w: 4800, h: 3600 };

export const REGIONS = [
  { id: "town",     name: "Emberfall Town",    sub: "where every road begins",        x: 1500, y: 2650, r: 620, ground: "#7fae56" },
  { id: "pinewood", name: "Pinewood Forest",   sub: "tall pines, older secrets",      x: 780,  y: 1500, r: 780, ground: "#4e7d43" },
  { id: "fields",   name: "Golden Fields",     sub: "wheat as far as the eye can see",x: 2750, y: 2150, r: 820, ground: "#c9a94e" },
  { id: "highlands",name: "Sunspire Highlands",sub: "stone teeth against the sky",    x: 1900, y: 620,  r: 900, ground: "#8b8a72" },
  { id: "coast",    name: "Mistral Coast",     sub: "salt wind and gull cries",       x: 4050, y: 1650, r: 860, ground: "#d9c28a" },
  { id: "ruins",    name: "Ashen Ruins",       sub: "the vale remembers fire",        x: 3450, y: 3050, r: 640, ground: "#7d7468" },
];

export const LANDMARKS = [
  { id: "fountain",  name: "Warden's Fountain", x: 1500, y: 2620, kind: "fountain" },
  { id: "inn",       name: "The Ember Inn",     x: 1330, y: 2480, kind: "inn" },
  { id: "mill",      name: "Harvest Windmill",  x: 2820, y: 1980, kind: "mill" },
  { id: "tower",     name: "Sunspire Tower",    x: 1980, y: 560,  kind: "tower" },
  { id: "lighthouse",name: "Mistral Lighthouse",x: 4380, y: 1180, kind: "lighthouse" },
  { id: "arch",      name: "Ashen Arch",        x: 3450, y: 2980, kind: "arch" },
  { id: "falls",     name: "Silverthread Falls",x: 1050, y: 820,  kind: "falls" },
  { id: "bridge",    name: "Old Stone Bridge",  x: 2380, y: 2380, kind: "bridge" },
];

// Roads are polylines; carts fly along them and crawl off them, so route choice matters.
export const ROADS = [
  [[1500,2620],[1900,2520],[2380,2380],[2820,2150],[3050,2050]],                 // town -> bridge -> fields
  [[2820,2150],[3300,1900],[3850,1650],[4280,1300],[4380,1180]],                 // fields -> coast -> lighthouse
  [[1500,2620],[1250,2150],[950,1750],[820,1500],[900,1100],[1050,820]],         // town -> pinewood -> falls
  [[1050,820],[1450,680],[1980,560],[2500,700],[3050,1150],[3850,1650]],         // falls -> tower -> coast
  [[3050,2050],[3250,2550],[3450,2980]],                                         // fields -> ruins
  [[1500,2620],[1950,2900],[2600,3050],[3450,2980]],                             // town -> ruins (south road)
  [[1980,560],[2050,1200],[2150,1800],[2380,2380]],                              // tower -> bridge (spine road)
];

// The river winds from the falls, under the bridge, to the coast lake.
export const RIVER = [[1050,820],[1400,1150],[1750,1500],[2050,1950],[2380,2380],[2900,2620],[3500,2500],[4050,2150],[4450,1900]];
export const LAKE = { x: 4250, y: 2050, rx: 430, ry: 300 };

export const SHRINES = [
  { id: "s-town",  name: "Town Shrine",     x: 1660, y: 2780 },
  { id: "s-pine",  name: "Pinewood Shrine", x: 760,  y: 1420 },
  { id: "s-field", name: "Harvest Shrine",  x: 2980, y: 2280 },
  { id: "s-spire", name: "Sunspire Shrine", x: 2130, y: 720 },
  { id: "s-coast", name: "Mistral Shrine",  x: 4150, y: 1450 },
  { id: "s-ash",   name: "Ashen Shrine",    x: 3300, y: 3120 },
  { id: "s-falls", name: "Falls Shrine",    x: 1180, y: 950 },
];

export const NPCS = [
  { id: "sella", name: "Warden Sella", x: 1560, y: 2580, color: "#b84a6e", home: [1560, 2580],
    lines: ["The vale's lanterns have gone dark, traveller.", "Light all seven shrines and dusk will hold no fear."] },
  { id: "bram",  name: "Miller Bram",  x: 2760, y: 2070, color: "#4a7ab8", home: [2760, 2070],
    lines: ["Finest wheat in the vale, ground by wind and patience.", "Mind the cart ruts on the harvest road!"] },
  { id: "yuna",  name: "Keeper Yuna",  x: 4330, y: 1260, color: "#3f9e8f", home: [4330, 1260],
    lines: ["The lighthouse keeps the mist honest.", "Starshards wash up along the shore after storms."] },
  { id: "odo",   name: "Hermit Odo",   x: 880,  y: 1580, color: "#7a5aa0", home: [880, 1580],
    lines: ["The pines whisper routes no map has drawn.", "Walk softly; the deer are listening."] },
  { id: "petra", name: "Smith Petra",  x: 1420, y: 2760, color: "#c96a2e", home: [1420, 2760],
    lines: ["A cinder-cart will carry you twice as fast on a road.", "Press F beside one and mind the corners."] },
];

export const CARTS = [
  { id: "cart-town",  x: 1710, y: 2560, angle: -0.4 },
  { id: "cart-field", x: 2920, y: 2090, angle: 0.9 },
  { id: "cart-coast", x: 3980, y: 1560, angle: -1.1 },
];

export const SHARDS = [
  [1180, 2380], [640, 1180], [1500, 980], [2350, 820], [3150, 1500], [3650, 2050],
  [4520, 1520], [4200, 2380], [3600, 2850], [2500, 3180], [900, 3050], [2050, 1650],
].map(([x, y], i) => ({ id: "shard-" + i, x, y }));

// Deterministic scatter so forests, rocks and flowers are identical for every player.
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function scatter(count, seed, accept) {
  const rnd = seeded(seed);
  const out = [];
  let guard = count * 30;
  while (out.length < count && guard-- > 0) {
    const x = 120 + rnd() * (WORLD.w - 240);
    const y = 120 + rnd() * (WORLD.h - 240);
    const item = { x, y, s: 0.75 + rnd() * 0.7, v: rnd() };
    if (accept(item)) out.push(item);
  }
  return out;
}

export function distanceToRoads(x, y) {
  let best = Infinity;
  for (const road of ROADS) {
    for (let i = 0; i + 1 < road.length; i++) {
      const [ax, ay] = road[i], [bx, by] = road[i + 1];
      const dx = bx - ax, dy = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
      const px = ax + dx * t, py = ay + dy * t;
      best = Math.min(best, Math.hypot(x - px, y - py));
    }
  }
  return best;
}

export function regionAt(x, y) {
  let best = REGIONS[0], bestD = Infinity;
  for (const r of REGIONS) {
    const d = Math.hypot(x - r.x, y - r.y) - r.r;
    if (d < bestD) { bestD = d; best = r; }
  }
  return best;
}

const inLake = (x, y) => ((x - LAKE.x) / LAKE.rx) ** 2 + ((y - LAKE.y) / LAKE.ry) ** 2 < 1.15;
const nearTown = (x, y) => Math.hypot(x - 1500, y - 2620) < 430;

export const TREES = scatter(520, 1234567, (t) =>
  distanceToRoads(t.x, t.y) > 85 && !inLake(t.x, t.y) && !nearTown(t.x, t.y) &&
  regionAt(t.x, t.y).id !== "fields" && regionAt(t.x, t.y).id !== "coast");
export const PINES = scatter(300, 7654321, (t) =>
  distanceToRoads(t.x, t.y) > 80 && !inLake(t.x, t.y) &&
  (regionAt(t.x, t.y).id === "pinewood" || regionAt(t.x, t.y).id === "highlands"));
export const ROCKS = scatter(150, 2468135, (t) => distanceToRoads(t.x, t.y) > 70 && !inLake(t.x, t.y));
export const FLOWERS = scatter(420, 1357924, (t) => distanceToRoads(t.x, t.y) > 55 && !inLake(t.x, t.y));
export const HOUSES = [
  { x: 1330, y: 2480, w: 150, h: 110, roof: "#a34a32", label: "Ember Inn" },
  { x: 1620, y: 2460, w: 110, h: 88, roof: "#7a4a8f", label: "Bakery" },
  { x: 1380, y: 2790, w: 118, h: 92, roof: "#c96a2e", label: "Smithy" },
  { x: 1840, y: 2850, w: 104, h: 84, roof: "#4a7ab8", label: "Chandlery" },
  { x: 1240, y: 2660, w: 96, h: 80, roof: "#5d8a4a", label: "Cottage" },
  { x: 1760, y: 2660, w: 96, h: 80, roof: "#b84a6e", label: "Cottage" },
  { x: 2560, y: 2430, w: 108, h: 86, roof: "#a34a32", label: "Farmhouse" },
  { x: 4080, y: 1330, w: 100, h: 82, roof: "#3f9e8f", label: "Fisher Hut" },
];
