// events.js — 10 shoreline events. Every choice trades something real:
// HP, gold, a card, a curse, or a relic. No free lunches on the post road.

const EV = (id, title, body, choices) => ({ id, title, body, choices });
const CH = (label, detail, fx) => ({ label, detail, fx });

export const EVENTS = [
  EV('sunken-postbox', 'The Sunken Postbox',
    'A cast-iron postbox stands in the shallows, slot just above water. '
    + 'Inside: forty years of undelivered mail, and something that ticks.',
    [
      CH('Fish out the letters', 'Gain 55 gold. Take a Waterlogged card.',
        { gold: 55, curse: 'waterlogged' }),
      CH('Open the ticking parcel', 'Lose 7 HP. Gain a random relic.',
        { hp: -7, relic: true }),
      CH('Post a letter of your own', 'Heal 8 HP. The road provides.',
        { heal: 8 }),
    ]),
  EV('chandlers-ghost', "The Chandler's Ghost",
    'A translucent shopkeeper polishes candles that are not there. '
    + '"One free," he says. "The fog pays the rest."',
    [
      CH('Take the free candle', 'Gain a random upgraded card.',
        { cardUp: true }),
      CH('Buy his whole stock', 'Pay 80 gold. Gain a relic.',
        { gold: -80, relic: true }),
      CH('Ask about the fog', 'Upgrade a random card in your deck.',
        { upgradeRandom: true }),
    ]),
  EV('tide-pool-mirror', 'The Tide-Pool Mirror',
    'The pool shows your reflection holding a different deck — '
    + 'sharper, stranger, possibly better.',
    [
      CH('Reach in and swap', 'Remove a random card. Gain a rare card.',
        { removeRandom: true, cardRare: true }),
      CH('Drink from the pool', 'Heal 12 HP. Take a Barnacled card.',
        { heal: 12, curse: 'barnacled' }),
      CH('Walk on', 'Nothing happens. The reflection waves.',
        {}),
    ]),
  EV('wreck-of-the-meridian', 'Wreck of the Meridian',
    'A mail ship split on the reef, hold open to the sky. '
    + 'Gulls have been at the cargo. Something glints below deck.',
    [
      CH('Climb down to the hold', 'Lose 9 HP. Gain 90 gold.',
        { hp: -9, gold: 90 }),
      CH('Salvage the rigging', 'Gain 2 random cards.',
        { cards: 2 }),
      CH('Ring the ship\'s bell', 'The fog answers. Gain a relic, take Waterlogged.',
        { relic: true, curse: 'waterlogged' }),
    ]),
  EV('keeper-before-you', 'The Keeper Before You',
    'An old woman tends a lantern identical to yours. '
    + '"Ninth tide\'s coming," she says. "Mind your chain."',
    [
      CH('Share your oil', 'Pay 40 gold. Heal 16 HP.',
        { gold: -40, heal: 16 }),
      CH('Ask her technique', 'Upgrade 2 random cards.',
        { upgradeRandom: 2 }),
      CH('Take her spare lantern', 'Gain a relic. She insists.',
        { relic: true }),
    ]),
  EV('bell-foundry-shrine', 'The Bell-Foundry Shrine',
    'A shrine of cracked bells. Each one, struck, rings a different '
    + 'note of a chord the fog almost remembers.',
    [
      CH('Strike the deep bell', 'Lose 6 HP. Gain 2 Strength in your next combat... permanently: +6 max HP.',
        { hp: -6, maxHp: 6 }),
      CH('Strike the bright bell', 'Gain 70 gold.',
        { gold: 70 }),
      CH('Strike them all', 'Take Barnacled. Gain a rare card.',
        { curse: 'barnacled', cardRare: true }),
    ]),
  EV('fog-market', 'The Fog Market',
    'Stalls with no vendors, prices chalked on slate. '
    + 'The fog itself seems to be running a tab.',
    [
      CH('Buy the mystery crate', 'Pay 60 gold. Gain a relic.',
        { gold: -60, relic: true }),
      CH('Sell your spare oil', 'Gain 65 gold. Lose 5 HP to the cold.',
        { gold: 65, hp: -5 }),
      CH('Trade a card', 'Remove a random card. Gain a random upgraded card.',
        { removeRandom: true, cardUp: true }),
    ]),
  EV('lighthouse-stairs', 'The Lighthouse Stairs',
    'Stairs spiral up a lighthouse with no top — just fog, '
    + 'and a door that was not there a moment ago.',
    [
      CH('Climb to the door', 'Lose 8 HP. Gain a rare card.',
        { hp: -8, cardRare: true }),
      CH('Rest on the landing', 'Heal 14 HP.',
        { heal: 14 }),
      CH('Mark the route', 'Gain 45 gold from a previous keeper\'s cache.',
        { gold: 45 }),
    ]),
  EV('drowned-choir', 'The Drowned Choir',
    'Voices harmonise under the pier, singing the tide tables. '
    + 'The harmony is perfect. The words are numbers.',
    [
      CH('Sing along', 'Heal 10 HP. Upgrade a random card.',
        { heal: 10, upgradeRandom: true }),
      CH('Conduct them', 'Gain a relic. Take Waterlogged.',
        { relic: true, curse: 'waterlogged' }),
      CH('Cover your ears', 'Gain 35 gold someone dropped, fleeing.',
        { gold: 35 }),
    ]),
  EV('last-ferry', 'The Last Ferry',
    'A ferry with no ferryman bumps the jetty, bell ringing itself. '
    + 'A sign: ONE PASSENGER. NO RETURN. TIPS APPRECIATED.',
    [
      CH('Pay the fare', 'Pay 50 gold. Skip ahead: heal 20 HP.',
        { gold: -50, heal: 20 }),
      CH('Ride without paying', 'Gain a relic. Take Barnacled.',
        { relic: true, curse: 'barnacled' }),
      CH('Wave it off', 'Nothing. The bell sounds disappointed.',
        {}),
    ]),
];

export function pickEvent(rng, seenIds) {
  const fresh = EVENTS.filter((e) => !seenIds.includes(e.id));
  return rng.pick(fresh.length ? fresh : EVENTS);
}
