// world-data.js — the whole vale as data: 6 districts, 8 landmarks, 7 roads,
// a river with one bridge, 24 glow shards, 7 shrine lanterns, 8 townsfolk.
// Rendering, the minimap and the full map all read this one source, so the
// map always matches the world.

export const WORLD = { width: 3200, height: 2400 };

export const DISTRICTS = [
  { id: "pinewood", name: "Pinewood Forest", x: 90, y: 90, w: 940, h: 1020, ground: "#2e7d46", deep: "#1f5c33", icon: "🌲" },
  { id: "ruins", name: "Ashen Ruins", x: 1090, y: 90, w: 1020, h: 900, ground: "#8d7d68", deep: "#6d5f4c", icon: "🏛" },
  { id: "sunspire", name: "Sunspire Highlands", x: 2170, y: 90, w: 940, h: 1020, ground: "#c98f4e", deep: "#a56f35", icon: "⛰" },
  { id: "town", name: "Emberfall Town", x: 90, y: 1170, w: 940, h: 1140, ground: "#69b455", deep: "#4c8f3c", icon: "🏠" },
  { id: "fields", name: "Golden Fields", x: 1090, y: 1050, w: 1020, h: 1260, ground: "#e3b83e", deep: "#c29427", icon: "🌾" },
  { id: "coast", name: "Mistral Coast", x: 2170, y: 1170, w: 940, h: 1140, ground: "#e8d29a", deep: "#cdb276", icon: "⚓" },
];

export const LANDMARKS = [
  { id: "fountain", name: "Fountain Plaza", x: 560, y: 1700, kind: "fountain" },
  { id: "market", name: "Ember Market", x: 820, y: 1520, kind: "market" },
  { id: "falls", name: "Silverthread Falls", x: 430, y: 560, kind: "falls" },
  { id: "arch", name: "The Ashen Arch", x: 1600, y: 480, kind: "arch" },
  { id: "tower", name: "Sunspire Tower", x: 2640, y: 520, kind: "tower" },
  { id: "windmill", name: "Goldwind Mill", x: 1560, y: 1580, kind: "windmill" },
  { id: "lighthouse", name: "Mistral Lighthouse", x: 2820, y: 1560, kind: "lighthouse" },
  { id: "shrine", name: "Ember Shrine", x: 560, y: 1300, kind: "shrine" },
];

// Roads are polylines; the cinder-cart is fast on them and slow off them.
export const ROADS = [
  [[560, 1700], [900, 1660], [1250, 1620], [1560, 1580], [1950, 1500], [2280, 1460], [2620, 1520], [2820, 1560]],
  [[560, 1700], [540, 1300], [500, 950], [450, 620]],
  [[450, 620], [900, 540], [1300, 500], [1600, 480], [2050, 500], [2400, 510], [2640, 520]],
  [[1560, 1580], [1580, 1150], [1600, 760], [1600, 480]],
  [[2640, 520], [2700, 950], [2780, 1250], [2820, 1560]],
  [[560, 1700], [620, 2050], [980, 2180], [1500, 2200], [2050, 2050], [2500, 1950]],
  [[820, 1520], [700, 1300], [560, 1300]],
];

// The Silverthread river: sail it by boat, cross it on foot at the bridge.
export const RIVER = [[430, 560], [760, 820], [1180, 980], [1680, 1120], [2080, 1300], [2320, 1620], [2520, 1980], [2760, 2310]];
export const BRIDGE = { x: 2080, y: 1300, angle: -0.42 };
export const SEA = { x: 2620, y: 1760, w: 580, h: 640 };
export const LAKE = { x: 430, y: 640, rx: 240, ry: 150 };

export const LANTERNS = [
  { id: "l-town", name: "Town Lantern", x: 660, y: 1600 },
  { id: "l-pine", name: "Pinewood Lantern", x: 300, y: 380 },
  { id: "l-ruins", name: "Ruins Lantern", x: 1760, y: 640 },
  { id: "l-sun", name: "Sunspire Lantern", x: 2480, y: 760 },
  { id: "l-fields", name: "Fields Lantern", x: 1380, y: 1900 },
  { id: "l-coast", name: "Coast Lantern", x: 2380, y: 1780 },
  { id: "l-shrine", name: "Shrine Lantern", x: 560, y: 1210 },
];

export const NPC_DEFS = [
  { name: "Mayor Brindle", role: "Mayor", x: 640, y: 1760, color: "#b03a5b", line: "Seven lanterns dark, and dusk coming. You are our best hope, walker." },
  { name: "Pell the Miller", role: "Miller", x: 1480, y: 1660, color: "#2f6fb2", line: "The mill sails only turn when the vale glows. Light the fields lantern!" },
  { name: "Sister Wren", role: "Shrine keeper", x: 500, y: 1370, color: "#7a4fb0", line: "Glow shards mend what dusk broke. Bring me four and I will bless your boots." },
  { name: "Old Tam", role: "Ferryman", x: 2260, y: 1520, color: "#2a9d8f", line: "Boat's yours, friend. The river runs faster than any road at night." },
  { name: "Rook", role: "Scout", x: 900, y: 700, color: "#3d7a37", line: "Deer flee east when the pines go quiet. Shards hide where they run." },
  { name: "Captain Ise", role: "Lighthouse keeper", x: 2740, y: 1640, color: "#d97b29", line: "My light still turns, but the coast lantern is the one ships pray to." },
  { name: "Moss", role: "Ruins delver", x: 1520, y: 580, color: "#6d5f4c", line: "The Arch remembers every lantern lit since the first ember fell." },
  { name: "Juniper", role: "Cartwright", x: 760, y: 1600, color: "#c2452d", line: "Cinder-cart loves a road and hates a field. Stay on the tan, go fast." },
];

export const UPGRADES = [
  { id: "boots", name: "Swift Boots", cost: 4, desc: "+35% walk speed" },
  { id: "lantern", name: "Bright Lantern", cost: 6, desc: "wider light at night" },
  { id: "turbo", name: "Cart Turbo", cost: 8, desc: "+45% cart speed" },
  { id: "sail", name: "Tall Sail", cost: 10, desc: "+50% boat speed" },
];

// Small deterministic RNG so every visit grows the same forest.
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function scatterIn(district, count, rand, margin = 70) {
  const spots = [];
  for (let i = 0; i < count; i += 1) {
    spots.push({
      x: district.x + margin + rand() * (district.w - margin * 2),
      y: district.y + margin + rand() * (district.h - margin * 2),
      s: 0.75 + rand() * 0.7,
      hue: rand(),
    });
  }
  return spots;
}

// Keep trees off the roads, out of the river and away from landmarks,
// so routes and destinations always read clearly.
function clearOfRoutesAndLandmarks(spots) {
  return spots.filter((s) =>
    distanceToRoads(s.x, s.y) > 66 &&
    distanceToRiver(s.x, s.y) > 74 &&
    LANDMARKS.every((lm) => Math.hypot(lm.x - s.x, lm.y - s.y) > 175) &&
    LANTERNS.every((l) => Math.hypot(l.x - s.x, l.y - s.y) > 90));
}

export function buildVegetation() {
  const rand = seededRandom(20261225);
  const byId = Object.fromEntries(DISTRICTS.map((d) => [d.id, d]));
  return {
    pines: clearOfRoutesAndLandmarks([...scatterIn(byId.pinewood, 170, rand), ...scatterIn(byId.sunspire, 54, rand)]),
    oaks: clearOfRoutesAndLandmarks([...scatterIn(byId.town, 50, rand), ...scatterIn(byId.fields, 36, rand), ...scatterIn(byId.coast, 22, rand)]),
    wheat: scatterIn(byId.fields, 260, rand, 40),
    flowers: [...scatterIn(byId.town, 90, rand, 40), ...scatterIn(byId.fields, 70, rand, 40), ...scatterIn(byId.pinewood, 40, rand, 40)],
    rocks: [...scatterIn(byId.ruins, 70, rand), ...scatterIn(byId.sunspire, 80, rand)],
    ruins: scatterIn(byId.ruins, 34, rand),
    houses: buildHouses(rand),
  };
}

function buildHouses(rand) {
  const roofs = ["#c2452d", "#2f6fb2", "#7a4fb0", "#d97b29", "#2a9d8f", "#b03a5b"];
  const houses = [];
  const rows = [
    [300, 1500], [430, 1460], [700, 1440], [880, 1700], [300, 1900], [470, 1980],
    [760, 1960], [920, 2050], [240, 2160], [640, 2200], [880, 1320], [250, 1320],
    [2350, 1400], [2520, 1380], [2400, 2050], [1700, 1400], [1300, 2050], [1850, 1950],
  ];
  rows.forEach(([x, y], i) => {
    houses.push({ x, y, w: 92 + rand() * 36, h: 74 + rand() * 26, roof: roofs[i % roofs.length] });
  });
  return houses;
}

// 24 glow shards: four hidden in each district, some off the roads on purpose.
export function buildShards() {
  const spots = [
    [300, 1560], [900, 1900], [620, 2140], [180, 1240],
    [220, 240], [820, 300], [700, 940], [180, 900],
    [1250, 260], [1980, 300], [1900, 820], [1180, 760],
    [2320, 240], [2980, 340], [2900, 900], [2280, 980],
    [1200, 1250], [1980, 1750], [1450, 2220], [1180, 1850],
    [2280, 1250], [2980, 1300], [2300, 2200], [2620, 2050],
  ];
  return spots.map(([x, y], i) => ({ id: i, x, y, taken: false }));
}

export function districtAt(x, y) {
  return DISTRICTS.find((d) => x >= d.x && x < d.x + d.w && y >= d.y && y < d.y + d.h) || DISTRICTS[3];
}

export function distanceToRoads(x, y) {
  let best = Infinity;
  for (const road of ROADS) {
    for (let i = 0; i < road.length - 1; i += 1) {
      best = Math.min(best, distanceToSegment(x, y, road[i], road[i + 1]));
    }
  }
  return best;
}

export function distanceToRiver(x, y) {
  let best = Infinity;
  for (let i = 0; i < RIVER.length - 1; i += 1) {
    best = Math.min(best, distanceToSegment(x, y, RIVER[i], RIVER[i + 1]));
  }
  const inSea = x > SEA.x && y > SEA.y;
  const inLake = ((x - LAKE.x) / LAKE.rx) ** 2 + ((y - LAKE.y) / LAKE.ry) ** 2 < 1;
  return inSea || inLake ? 0 : best;
}

function distanceToSegment(px, py, [ax, ay], [bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}
