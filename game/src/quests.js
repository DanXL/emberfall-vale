// The valley's story in four chapters, plus the villagers who tell it.
// Every chapter sends the traveler across the map by a different road, so
// finishing the game means crossing the whole world.

export const NPCS = [
  { id: "mara", name: "Mara the Mapmaker", x: 1468, y: 1218, home: [1468, 1218], color: "#9c4a6b", hair: "#4a2c20", phase: 0,
    lines: ["The ember fountain is dimming, traveler. Three sun shards fell across the vale — bring them home and the valley keeps its light."] },
  { id: "fenn", name: "Fenn the Miller", x: 700, y: 660, home: [700, 660], color: "#7a8c3f", hair: "#d9c9a3", phase: 2,
    lines: ["Mind the sails, they turn for no one. A shard landed in my wheat — take it, and mind you don't trample the rows."] },
  { id: "sella", name: "Sella the Fisher", x: 760, y: 2108, home: [760, 2108], color: "#4a7dc9", hair: "#22262b", phase: 4,
    lines: ["Something golden glints off the dock at dawn. And if you're crossing the vale, take the dune-cart — she flies on the coast road."] },
  { id: "ivo", name: "Ivo the Stargazer", x: 2860, y: 680, home: [2860, 680], color: "#5a5a9c", hair: "#e8e8e8", phase: 1,
    lines: ["The charts say the beacons must burn in one night: harbor light, keep banner, crystal hollow. Then the Sunspire gate will open."] },
  { id: "bram", name: "Bram the Smith", x: 1340, y: 1360, home: [1340, 1360], color: "#8a5a44", hair: "#3a2a1c", phase: 3,
    lines: ["Coins on the roads are the old toll-keepers' leavings. Pick them up — nobody's counting but you."] },
  { id: "pip", name: "Pip", x: 1520, y: 560, home: [1520, 560], color: "#c96f4a", hair: "#6e4f33", phase: 5,
    lines: ["I raced a cart from the market to the keep once. Lost. The north road bends like a ribbon — brake before the bridge!"] },
];

export const SHARDS = [
  { id: "shard-wheat", x: 470, y: 880, place: "Wheatmere Fields" },
  { id: "shard-harbor", x: 980, y: 2160, place: "Gullhaven shore" },
  { id: "shard-pine", x: 2620, y: 1180, place: "the Pinewood" },
];

export const BEACONS = [
  { id: "beacon-harbor", x: 520, y: 2060, place: "Gullhaven Light", lit: false },
  { id: "beacon-keep", x: 1440, y: 470, place: "Sunspire Keep", lit: false },
  { id: "beacon-crystal", x: 2890, y: 1330, place: "Crystal Hollow", lit: false },
];

// Chapter definitions: title, journal text, and where the route leads.
export const CHAPTERS = [
  {
    id: "meet-mara",
    title: "Chapter I — The Dimming Fountain",
    objective: "Speak with Mara the Mapmaker in Emberfall Market",
    target: { x: 1468, y: 1218 },
    hint: "Follow the dotted route. Press E to talk.",
  },
  {
    id: "shards",
    title: "Chapter II — Three Fallen Suns",
    objective: "Recover the sun shards (Wheatmere · Gullhaven · Pinewood)",
    target: null, // nearest unrecovered shard
    hint: "Walk over a shard to claim it. The cart makes the long roads short.",
  },
  {
    id: "parcel",
    title: "Chapter III — A Parcel for the Stars",
    objective: "Carry Mara's star-charts to Ivo at Starwatch Observatory",
    target: { x: 2860, y: 680 },
    hint: "East over the north bridge. Press E beside Ivo to hand them over.",
  },
  {
    id: "beacons",
    title: "Chapter IV — One Night, Three Fires",
    objective: "Light the beacons: Gullhaven · Sunspire · Crystal Hollow",
    target: null, // nearest unlit beacon
    hint: "Stand at a beacon and press E. Dusk is coming — the fires will show.",
  },
  {
    id: "gate",
    title: "Finale — The Sunspire Gate",
    objective: "Return to the ember fountain and wake the valley",
    target: { x: 1420, y: 1280 },
    hint: "Press E at the fountain.",
  },
  {
    id: "free",
    title: "Emberfall Vale — Free Roam",
    objective: "The valley is lit. Roam, gather coins, revisit every landmark",
    target: null,
    hint: "Press M for the map. The roads are yours.",
  },
];

export function chapterTarget(state) {
  const ch = CHAPTERS[state.chapter];
  if (ch.id === "shards") {
    const left = state.shards.filter((s) => !s.taken);
    if (!left.length) return null;
    return left.reduce((a, b) =>
      Math.hypot(a.x - state.player.x, a.y - state.player.y) <
      Math.hypot(b.x - state.player.x, b.y - state.player.y) ? a : b);
  }
  if (ch.id === "beacons") {
    const left = state.beacons.filter((b) => !b.lit);
    if (!left.length) return null;
    return left.reduce((a, b) =>
      Math.hypot(a.x - state.player.x, a.y - state.player.y) <
      Math.hypot(b.x - state.player.x, b.y - state.player.y) ? a : b);
  }
  return ch.target;
}
