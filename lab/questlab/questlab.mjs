// questlab: quests that check what happened (module K1). Three parts: a quest as a state machine with guards,
// a checker for quest definitions, and an engine that survives crashes and repeated events.
// Run `node check_questlab.mjs 1` (or 2, 3, all). Everything marked TODO is yours.
//
// A quest definition:
//   { id: 'bramble', start: 'find', states: {
//       find:  { on: [{ event: 'talk', npc: 'bramble', near: 4, to: 'herbs' }] },
//       herbs: { on: [{ event: 'talk', npc: 'bramble', near: 4, has: { sage: 3 }, take: { sage: 3 }, to: 'done', reward: { coin: 10 } }] },
//       done:  { end: true } } }
// A state has either `on` (a list of transitions, tried in order) or `end: true`.
// A transition may have:
//   event  'talk', 'enter' or 'kill'. Always present.
//   npc    for 'talk': who must be spoken to.        near  the greatest distance allowed.
//   place  for 'enter': the name of the place.
//   mob    for 'kill': the kind of creature.         count how many kills are needed (1 if absent).
//   has    items the player must hold now.           take  items removed, reward items given.
//   to     the next state.
// Events:  { id, type: 'talk', player, npc }   { id, type: 'enter', player, place }   { id, type: 'kill', player, mob }
// The world, which is the only authority on what is true:
//   world.player(name) -> { x, y, z } or null       world.place(name) -> { x, y, z, r } or null
//   world.npc(name) -> null if there is no such person or their area isn't loaded, else { x, y, z, alive }
//   world.items(name) -> { sage: 2, ... }

/** Straight-line distance between two points. PROVIDED. */
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

// ==================================================================== PART 1: one step
/** A player's progress in a quest: { state, kills }. kills counts the current state's kills of each mob. PROVIDED. */
export const begin = def => ({ state: def.start, kills: {} });

/**
 * Apply one event. Return { next, take, reward }: the new progress, and the items to remove and give ({} if none).
 * If nothing applies, `next` must be the same object as `progress`. Never change `progress` or `def`.
 * 'talk'  needs an event that names this npc, and an npc who is there, alive, and within `near` of the player.
 * 'enter' needs an event that names this place, and the player within its radius r now.
 * 'kill'  adds one for the event's mob if some transition of the state counts it; the transition fires at `count`.
 * `has` must hold as well, for every kind. Changing state clears kills. A kill that is counted but doesn't yet
 * complete a transition returns new progress in the same state.
 */
export function step(def, progress, event, world) {
  return { next: progress, take: {}, reward: {} }; // TODO (part 1)
}

// ==================================================================== PART 2: mistakes in a definition
/**
 * Return a sorted list of problems, [] if there are none:
 *   'missing X'      a transition (or `start`) leads to X, which isn't a state
 *   'unreachable X'  no path leads from the start to X
 *   'stuck X'        X can be reached, but no path from X leads to a state with end: true
 * Each problem once. Links to missing states lead nowhere.
 */
export function problems(def) {
  return []; // TODO (part 2)
}

// ==================================================================== PART 3: crashes and repeats
// store.get(key) -> string or null      store.put(key, text)     Each put is atomic and durable.
// bag.apply(player, token, take, reward)  Atomic and durable. A token that was applied before does nothing.
// The server can stop at any call to store or bag. A new Engine is then made with the same store and bag, and the
// last event may be delivered again. The same event may also arrive twice without a crash.
export class Engine {
  /** defs: a list of quest definitions. Every player starts every quest at its start state. */
  constructor(defs, world, store, bag) { this.defs = defs; this.world = world; this.store = store; this.bag = bag; } // extend (part 3)
  /** Apply an event to all of the player's quests. An event id that was handled completely must have no effect. */
  handle(event) {
    // TODO (part 3)
  }
  /** The state name of a player's quest. */
  state(player, questId) { return this.defs.find(d => d.id === questId).start; } // TODO (part 3)
}
