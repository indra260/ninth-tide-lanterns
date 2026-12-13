// Shrine-and-shoreline events. Each choice is a real trade, never free text:
// apply() mutates the run through the helpers in run.js and returns a result line.
export const EVENTS = [
  {
    id: "drowned_mailbox",
    title: "The Drowned Mailbox",
    body: "A post box stands in the shallows, flag up. Inside: one dry letter, addressed to you, in your own handwriting. It is dated tomorrow.",
    choices: [
      { label: "Open it", hint: "Gain a random card, lose 6 HP", fx: { card: 1, hp: -6 } },
      { label: "Post it onward unread", hint: "Gain 45 gold", fx: { gold: 45 } },
      { label: "Leave the flag up", hint: "Heal 8 HP", fx: { heal: 8 } },
    ],
  },
  {
    id: "lantern_shrine",
    title: "Shrine of Spent Lanterns",
    body: "Hundreds of dead lanterns hang from a wrecked mast. One still burns, though its oil ran out a century ago. It seems to be waiting for a trade.",
    choices: [
      { label: "Give it your brightest card", hint: "Remove a random card, gain a relic", fx: { removeRandom: 1, relic: 1 } },
      { label: "Cup your hands around the flame", hint: "Upgrade a random card", fx: { upgradeRandom: 1 } },
      { label: "Walk on", hint: "Nothing happens", fx: {} },
    ],
  },
  {
    id: "talking_gull",
    title: "The Gull That Knows Prices",
    body: "\"Storm coming,\" says the gull, in the harbourmaster's voice. \"Also, your left boot leaks. Also, I accept payment in shiny things.\"",
    choices: [
      { label: "Pay the gull 30 gold", hint: "Gain a relic", fx: { gold: -30, relic: 1 }, needGold: 30 },
      { label: "Ask about the storm", hint: "Gain 2 Max HP", fx: { maxHp: 2 } },
      { label: "Offer it a soggy card", hint: "Remove a random card", fx: { removeRandom: 1 } },
    ],
  },
  {
    id: "low_tide_wreck",
    title: "Wreck at Low Tide",
    body: "The tide has pulled back from a mail ship split on the reef. Its strongbox glints in the hold. The water is already coming back.",
    choices: [
      { label: "Dive for the strongbox", hint: "Gain 90 gold, lose 10 HP", fx: { gold: 90, hp: -10 } },
      { label: "Salvage the dry stores", hint: "Heal 12 HP", fx: { heal: 12 } },
      { label: "Search the captain's cabin", hint: "Gain a random card", fx: { card: 1 } },
    ],
  },
  {
    id: "keeper_ghost",
    title: "The Previous Keeper",
    body: "She is still trimming a wick that no longer exists. \"The ninth tide isn't weather,\" she says. \"It's a debt. Mind how you spend your light.\"",
    choices: [
      { label: "Ask her to teach you", hint: "Upgrade 2 random cards, lose 5 HP", fx: { upgradeRandom: 2, hp: -5 } },
      { label: "Sit with her a while", hint: "Heal 14 HP", fx: { heal: 14 } },
      { label: "Promise to finish the route", hint: "Gain 4 Max HP", fx: { maxHp: 4 } },
    ],
  },
  {
    id: "brine_spring",
    title: "The Brine Spring",
    body: "A spring of clear water bubbles up through salt crust. Gulls drink here and afterwards remember every harbour they have ever seen.",
    choices: [
      { label: "Drink deep", hint: "Heal 16 HP", fx: { heal: 16 } },
      { label: "Bottle it for the road", hint: "Gain a random card and 20 gold", fx: { card: 1, gold: 20 } },
      { label: "Wash the fog off your deck", hint: "Remove a random card, heal 6", fx: { removeRandom: 1, heal: 6 } },
    ],
  },
  {
    id: "tide_clock",
    title: "The Tide Clock",
    body: "A brass clock stands on the reef, its hands chasing a tide that has not happened yet. It ticks only when you hold your breath.",
    choices: [
      { label: "Wind it backward", hint: "Upgrade a random card, lose 4 HP", fx: { upgradeRandom: 1, hp: -4 } },
      { label: "Wind it forward", hint: "Gain 60 gold and a random card", fx: { gold: 60, card: 1 } },
      { label: "Let it run down", hint: "Heal 10 HP, gain 2 Max HP", fx: { heal: 10, maxHp: 2 } },
    ],
  },
  {
    id: "unlit_ferry",
    title: "The Unlit Ferry",
    body: "A ferry with no lantern waits at the jetty. The ferryman holds out a hand with too many fingers and says the fare is whatever you can spare.",
    choices: [
      { label: "Pay 40 gold", hint: "Gain a relic", fx: { gold: -40, relic: 1 }, needGold: 40 },
      { label: "Give a card as fare", hint: "Remove a random card, gain 35 gold", fx: { removeRandom: 1, gold: 35 } },
      { label: "Walk the causeway instead", hint: "Lose 5 HP, gain a random card", fx: { hp: -5, card: 1 } },
    ],
  },
];

export function rollEvent(rng, seenIds) {
  const pool = EVENTS.filter((e) => !seenIds.includes(e.id));
  return rng.pick(pool.length ? pool : EVENTS);
}
