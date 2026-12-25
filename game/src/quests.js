// quests.js — the nine-quest story chain that tours all six districts.
// Each quest points at a real place, person or lantern in world-data.js;
// finishing one pays glow shards and experience and unlocks the next.

export const QUEST_CHAIN = [
  { id: "q1", title: "Speak with Mayor Brindle", kind: "talk", target: "Mayor Brindle", x: 640, y: 1760, reward: 2, xp: 40 },
  { id: "q2", title: "Light the Town Lantern", kind: "lantern", target: "l-town", x: 660, y: 1600, reward: 2, xp: 60 },
  { id: "q3", title: "Gather 4 glow shards", kind: "shards", target: 4, x: 560, y: 1300, reward: 3, xp: 60 },
  { id: "q4", title: "Ride the cart to Goldwind Mill", kind: "reach", target: "windmill", x: 1560, y: 1580, reward: 3, xp: 80 },
  { id: "q5", title: "Light the Fields Lantern", kind: "lantern", target: "l-fields", x: 1380, y: 1900, reward: 3, xp: 80 },
  { id: "q6", title: "Sail the river to Mistral Coast", kind: "reach", target: "lighthouse", x: 2820, y: 1560, reward: 4, xp: 100 },
  { id: "q7", title: "Light the Coast Lantern", kind: "lantern", target: "l-coast", x: 2380, y: 1780, reward: 4, xp: 100 },
  { id: "q8", title: "Climb to Sunspire Tower", kind: "reach", target: "tower", x: 2640, y: 520, reward: 5, xp: 120 },
  { id: "q9", title: "Relight the Shrine Lantern", kind: "lantern", target: "l-shrine", x: 560, y: 1210, reward: 6, xp: 160 },
];

export function currentQuest(state) {
  return QUEST_CHAIN[state.questIndex] || null;
}

export function questProgressText(state) {
  const quest = currentQuest(state);
  if (!quest) return "All 9 quests complete — the vale glows again!";
  if (quest.kind === "shards") {
    return `${quest.title}  (${Math.min(state.shards, quest.target)}/${quest.target})`;
  }
  return quest.title;
}

// Returns a banner string when the active quest completes, else null.
export function checkQuestCompletion(state, event) {
  const quest = currentQuest(state);
  if (!quest) return null;
  const done =
    (quest.kind === "talk" && event.type === "talk" && event.name === quest.target) ||
    (quest.kind === "lantern" && event.type === "lantern" && event.id === quest.target) ||
    (quest.kind === "shards" && state.shards >= quest.target) ||
    (quest.kind === "reach" && event.type === "reach" && event.id === quest.target);
  if (!done) return null;
  state.questIndex += 1;
  state.shards += quest.reward;
  gainExperience(state, quest.xp);
  const next = currentQuest(state);
  return next
    ? `Quest complete! +${quest.reward} shards · Next: ${next.title}`
    : `Final quest complete! +${quest.reward} shards · The vale glows again!`;
}

export function gainExperience(state, xp) {
  state.xp += xp;
  while (state.xp >= state.level * 120) {
    state.xp -= state.level * 120;
    state.level += 1;
    state.banner = `Level ${state.level}! The ember in your chest burns brighter.`;
    state.bannerUntil = performance.now() + 4200;
  }
}
