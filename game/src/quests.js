// Emberfall Vale — the lantern quest chain. Each quest points at a place in the world,
// so following the story is also a tour of every region, road and landmark in the vale.

export const QUESTS = [
  { id: "meet-sella", title: "The First Lantern", reward: 20, target: { x: 1560, y: 2580, label: "Warden Sella" },
    text: "Meet Warden Sella by the town fountain and hear what befell the vale.",
    doneText: "Sella presses a warm ember into your lantern. \"Seven shrines, traveller.\"" },
  { id: "light-town", title: "A Light for Home", reward: 30, target: { x: 1660, y: 2780, label: "Town Shrine" },
    text: "Light the Town Shrine lantern south-east of the fountain. Press E beside it.",
    doneText: "The Town Shrine blooms with light. Emberfall Town glows again." },
  { id: "ride-cart", title: "Wheels of Ember", reward: 40, target: { x: 1710, y: 2560, label: "Cinder-cart" },
    text: "Smith Petra's cinder-cart waits by the plaza. Press F to ride — roads are fast, fields are slow.",
    doneText: "The cinder stove purrs. The whole vale just got smaller." },
  { id: "light-pine", title: "Whispers in the Pinewood", reward: 60, target: { x: 760, y: 1420, label: "Pinewood Shrine" },
    text: "Follow the north-west road through Pinewood Forest and light its shrine.",
    doneText: "Pine shadows retreat from the shrine's warm circle." },
  { id: "light-falls", title: "Silverthread Falls", reward: 60, target: { x: 1180, y: 950, label: "Falls Shrine" },
    text: "Ride on to Silverthread Falls and light the shrine above the spray.",
    doneText: "Mist and emberlight braid together over the falls." },
  { id: "light-spire", title: "The Sunspire Climb", reward: 80, target: { x: 2130, y: 720, label: "Sunspire Shrine" },
    text: "Cross the highlands to Sunspire Tower and light the shrine in its shadow.",
    doneText: "From the highlands, two lanterns now answer yours." },
  { id: "light-field", title: "Harvest Gold", reward: 80, target: { x: 2980, y: 2280, label: "Harvest Shrine" },
    text: "Take the spine road south, cross the Old Stone Bridge, and light the Harvest Shrine.",
    doneText: "Golden Fields shimmer under a second, kinder sun." },
  { id: "light-coast", title: "Salt and Ember", reward: 100, target: { x: 4150, y: 1450, label: "Mistral Shrine" },
    text: "Follow the coast road to the Mistral Lighthouse and light the shore shrine.",
    doneText: "Keeper Yuna salutes from the lighthouse door." },
  { id: "light-ash", title: "Ashes Remember", reward: 120, target: { x: 3300, y: 3120, label: "Ashen Shrine" },
    text: "One lantern remains, among the Ashen Ruins in the south. Light it, and the vale is whole.",
    doneText: "Seven lanterns burn. Emberfall Vale is safe until spring — and you lit the way." },
];

export function createQuestState() {
  return { index: 0, completed: [], coins: 0, xp: 0 };
}

export function activeQuest(state) {
  return state.index < QUESTS.length ? QUESTS[state.index] : null;
}

export function completeActiveQuest(state) {
  const quest = activeQuest(state);
  if (!quest) return null;
  state.completed.push(quest.id);
  state.coins += quest.reward;
  state.xp += 40 + state.index * 15;
  state.index += 1;
  return quest;
}

export function levelFor(xp) {
  return 1 + Math.floor(Math.sqrt(xp / 90));
}

export function questProgress(state) {
  return QUESTS.length === 0 ? 1 : state.completed.length / QUESTS.length;
}
