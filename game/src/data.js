// Tideglass — all game content as data: 37 cards, 12 relics, 6 potions,
// 8 ordinary creatures, 2 elites, the boss, and 6 chart-room events.
// Everything here is original to this game: tides, bells, salt and glass.
//
// A card effect is a flat bag of numbers the engine interprets:
//   dmg/hits/aoe  attack damage (per hit, to one enemy or all)
//   block draw energy heal gold selfDmg
//   soaked weak bleed frail   statuses applied to the target (or all)
//   strength thorns regen plating drawPerTurn energyPerTurn   self buffs
//   weakSelf frailSelf soakedSelf   drawbacks
//   exhaust       the card leaves the combat after use
// `up` overrides fields for the upgraded (+) version; `upCost` changes cost.

const C = (id, name, cost, type, rarity, target, motif, eff, up, flavor, upCost) =>
  ({ id, name, cost, type, rarity, target, motif, eff, up: up || {}, flavor, upCost });

export const CARDS = {};
function def(card) { CARDS[card.id] = card; }

// ---- Starter deck (basic) -------------------------------------------------
def(C('shard', 'Glass Shard', 1, 'attack', 'basic', 'enemy', 'glass', { dmg: 7 }, { dmg: 10 }, 'The tower windows broke inward.'));
def(C('guard', 'Salt Guard', 1, 'skill', 'basic', 'self', 'salt', { block: 6 }, { block: 9 }, 'A crust the sea cannot argue with.'));
def(C('chart', 'Tide Chart', 1, 'skill', 'basic', 'self', 'chart', { draw: 2 }, {}, 'Ink that only dries underwater.', 0));
def(C('toll', 'Bell Toll', 2, 'attack', 'basic', 'enemy', 'bell', { dmg: 9, soaked: 1 }, { dmg: 12, soaked: 2 }, 'Every bell down here rings for someone.'));

// ---- Common ---------------------------------------------------------------
def(C('riptide', 'Riptide', 1, 'attack', 'common', 'enemy', 'wave', { dmg: 6, draw: 1 }, { dmg: 9, draw: 1 }, 'It pulls, then it shows you why.'));
def(C('undertow', 'Undertow', 1, 'attack', 'common', 'enemy', 'wave', { dmg: 4, hits: 2 }, { dmg: 5, hits: 2 }, 'Twice taken, twice returned.'));
def(C('brine', 'Brine Needle', 1, 'attack', 'common', 'enemy', 'salt', { dmg: 5, bleed: 3 }, { dmg: 7, bleed: 4 }, 'Salt finds every seam.'));
def(C('kelp', 'Kelp Lash', 0, 'attack', 'common', 'enemy', 'kelp', { dmg: 4, weak: 1 }, { dmg: 6, weak: 1 }, 'The garden fights back.'));
def(C('foam', 'Foamwall', 1, 'skill', 'common', 'self', 'wave', { block: 8 }, { block: 11 }, 'Soft, briefly, is enough.'));
def(C('slack', 'Slackwater', 0, 'skill', 'common', 'self', 'moon', { energy: 1, exhaust: 1 }, { energy: 1, draw: 1, exhaust: 1 }, 'The held breath between tides.'));
def(C('lantern', 'Lantern Oil', 1, 'skill', 'common', 'self', 'lantern', { block: 4, draw: 1 }, { block: 6, draw: 2 }, 'Light is a kind of armour.'));
def(C('anchor', 'Anchor Drop', 2, 'attack', 'common', 'enemy', 'anchor', { dmg: 13 }, { dmg: 17 }, 'Gravity, delivered by chain.'));
def(C('pearl', 'Pearl Draught', 1, 'skill', 'common', 'self', 'pearl', { heal: 4, exhaust: 1 }, { heal: 7, exhaust: 1 }, 'Ground moonlight, swallowed.'));
def(C('breaker', 'Breaker Spray', 1, 'attack', 'common', 'all', 'wave', { dmg: 4, aoe: 1 }, { dmg: 6, aoe: 1 }, 'The whole room gets wet.'));

// ---- Uncommon -------------------------------------------------------------
def(C('maelstrom', 'Maelstrom', 2, 'attack', 'uncommon', 'all', 'storm', { dmg: 9, aoe: 1 }, { dmg: 12, aoe: 1 }, 'The chart folds into a funnel.'));
def(C('harpoon', 'Glass Harpoon', 2, 'attack', 'uncommon', 'enemy', 'glass', { dmg: 10, soaked: 2 }, { dmg: 14, soaked: 2 }, 'It lets the sea in after it.'));
def(C('drownbell', 'Drowning Bell', 2, 'attack', 'uncommon', 'enemy', 'bell', { dmg: 8, bleed: 5 }, { dmg: 11, bleed: 6 }, 'It tolls inside the ribs.'));
def(C('ripcurrent', 'Rip Current', 1, 'attack', 'uncommon', 'enemy', 'wave', { dmg: 8, frailSelf: 1 }, { dmg: 11, frailSelf: 1 }, 'Fast water, thin footing.'));
def(C('tidepool', 'Tidepool Aegis', 2, 'skill', 'uncommon', 'self', 'pearl', { block: 14 }, { block: 18 }, 'A whole shore, held still.'));
def(C('fog', 'Fogbank', 1, 'skill', 'uncommon', 'all', 'moon', { block: 4, weak: 2, aoe: 1 }, { block: 6, weak: 3, aoe: 1 }, 'Nobody aims well in this.'));
def(C('stormglass', 'Stormglass', 1, 'power', 'uncommon', 'self', 'glass', { strength: 2 }, { strength: 3 }, 'The crystals lean toward violence.'));
def(C('barnacle', 'Barnacle Coat', 1, 'power', 'uncommon', 'self', 'salt', { thorns: 3 }, { thorns: 5 }, 'Touch, and be filed down.'));
def(C('current', 'Favourable Current', 1, 'power', 'uncommon', 'self', 'wave', { drawPerTurn: 1 }, {}, 'The water has chosen a side.', 0));
def(C('salvage', 'Salvage', 1, 'skill', 'uncommon', 'self', 'anchor', { draw: 3, exhaust: 1 }, { draw: 4, exhaust: 1 }, 'Everything lost is somewhere.'));
def(C('moonlit', 'Moonlit Chart', 0, 'skill', 'uncommon', 'self', 'moon', { draw: 1, energy: 1, exhaust: 1 }, { draw: 2, energy: 1, exhaust: 1 }, 'Read by a light that drowned.'));
def(C('keel', 'Keelbreaker', 3, 'attack', 'uncommon', 'enemy', 'anchor', { dmg: 20 }, { dmg: 26 }, 'Ships remember this sound.'));
def(C('siren', "Siren's Answer", 1, 'skill', 'uncommon', 'enemy', 'bell', { weak: 3, soaked: 2 }, { weak: 4, soaked: 3 }, 'You sing back, off-key, on purpose.'));
def(C('tempered', 'Tempered Glass', 1, 'power', 'uncommon', 'self', 'glass', { plating: 2 }, { plating: 3 }, 'Annealed against the deep.'));

// ---- Rare -----------------------------------------------------------------
def(C('tsunami', 'Tsunami Ledger', 3, 'attack', 'rare', 'all', 'storm', { dmg: 16, soaked: 1, aoe: 1 }, { dmg: 20, soaked: 2, aoe: 1 }, 'Every debt the sea is owed.'));
def(C('cathedral', 'Drowned Cathedral', 3, 'power', 'rare', 'self', 'tower', { energyPerTurn: 1 }, {}, 'Its organ still breathes.', 2));
def(C('leviathan', "Leviathan's Tooth", 2, 'attack', 'rare', 'enemy', 'glass', { dmg: 7, hits: 3 }, { dmg: 9, hits: 3 }, 'One tooth. Three bites.'));
def(C('still', 'Still Water', 2, 'skill', 'rare', 'self', 'moon', { heal: 8, block: 10, exhaust: 1 }, { heal: 12, block: 14, exhaust: 1 }, 'For one moment, nothing moves.'));
def(C('grandpeal', 'Grand Peal', 2, 'attack', 'rare', 'all', 'bell', { dmg: 10, weak: 1, aoe: 1 }, { dmg: 13, weak: 2, aoe: 1 }, 'All nine bells, agreeing.'));
def(C('abyss', 'Abyssal Chart', 0, 'skill', 'rare', 'self', 'chart', { draw: 3, exhaust: 1 }, { draw: 3, energy: 1, exhaust: 1 }, 'The margin says: here be you.'));
def(C('saltcrown', 'Salt Crown', 2, 'power', 'rare', 'self', 'salt', { strength: 3, regen: 2 }, { strength: 4, regen: 3 }, 'Heavy is the head that floats.'));
def(C('glassheart', 'Glass Heart', 1, 'power', 'rare', 'self', 'glass', { thorns: 2, plating: 2 }, { thorns: 3, plating: 3 }, 'It beats in reflections.'));
def(C('lowtide', 'Final Low Tide', 3, 'attack', 'rare', 'enemy', 'moon', { dmg: 30, exhaust: 1 }, { dmg: 38, exhaust: 1 }, 'The sea leaves. All of it. At once.'));

export const STARTER_DECK = ['shard', 'shard', 'shard', 'shard', 'guard', 'guard', 'guard', 'guard', 'chart', 'toll'];
export const REWARD_POOL = Object.values(CARDS).filter((c) => c.rarity !== 'basic').map((c) => c.id);

// Human-readable card text, generated from the numbers so upgrades and
// strength scaling can never disagree with what the engine will do.
export function effectLines(eff) {
  const lines = [];
  if (eff.dmg) {
    const hits = eff.hits || 1;
    lines.push(`Deal ${eff.dmg}${hits > 1 ? ` damage ${hits} times` : ' damage'}${eff.aoe ? ' to ALL enemies' : ''}.`);
  }
  if (eff.block) lines.push(`Gain ${eff.block} Block.`);
  if (eff.soaked) lines.push(`Apply ${eff.soaked} Soaked${eff.aoe ? ' to ALL enemies' : ''}.`);
  if (eff.weak) lines.push(`Apply ${eff.weak} Weak${eff.aoe ? ' to ALL enemies' : ''}.`);
  if (eff.bleed) lines.push(`Apply ${eff.bleed} Bleed.`);
  if (eff.frail) lines.push(`Apply ${eff.frail} Frail.`);
  if (eff.strength) lines.push(`Gain ${eff.strength} Strength.`);
  if (eff.thorns) lines.push(`Gain ${eff.thorns} Thorns.`);
  if (eff.regen) lines.push(`Gain ${eff.regen} Regen.`);
  if (eff.plating) lines.push(`Gain ${eff.plating} Plating.`);
  if (eff.drawPerTurn) lines.push(`Draw ${eff.drawPerTurn} extra card each turn.`);
  if (eff.energyPerTurn) lines.push(`Gain ${eff.energyPerTurn} extra Energy each turn.`);
  if (eff.draw) lines.push(`Draw ${eff.draw} card${eff.draw > 1 ? 's' : ''}.`);
  if (eff.energy) lines.push(`Gain ${eff.energy} Energy.`);
  if (eff.heal) lines.push(`Heal ${eff.heal} HP.`);
  if (eff.gold) lines.push(`Gain ${eff.gold} gold.`);
  if (eff.selfDmg) lines.push(`Lose ${eff.selfDmg} HP.`);
  if (eff.frailSelf) lines.push(`Gain ${eff.frailSelf} Frail.`);
  if (eff.weakSelf) lines.push(`Gain ${eff.weakSelf} Weak.`);
  if (eff.soakedSelf) lines.push(`Gain ${eff.soakedSelf} Soaked.`);
  if (eff.exhaust) lines.push('Exhaust.');
  return lines;
}

// A card instance is {id, up}. cardView resolves it for display + play.
export function cardView(inst) {
  const d = CARDS[inst.id];
  const eff = inst.up ? { ...d.eff, ...d.up } : { ...d.eff };
  return {
    id: d.id, up: !!inst.up, name: d.name + (inst.up ? '+' : ''),
    cost: inst.up && d.upCost !== undefined ? d.upCost : d.cost,
    type: d.type, rarity: d.rarity, target: d.target, motif: d.motif,
    flavor: d.flavor, eff, lines: effectLines(eff),
  };
}

// ---- Relics ----------------------------------------------------------------
export const RELICS = {
  compass: { name: 'Brass Compass', icon: 'compass', text: 'Draw 1 extra card on the first turn of each combat.' },
  locket: { name: 'Salt Locket', icon: 'locket', text: 'Heal 2 HP after each combat.' },
  clapper: { name: 'Iron Clapper', icon: 'bell', text: 'Your first Attack each combat deals 4 extra damage.' },
  tidepearl: { name: 'Tide Pearl', icon: 'pearl', text: 'Gain 1 extra Energy on the first turn of each combat.' },
  buoy: { name: 'Glass Buoy', icon: 'buoy', text: 'Start each combat with 8 Block.' },
  moondial: { name: 'Moon Dial', icon: 'moon', text: 'Every 3rd turn, gain 1 extra Energy.' },
  anchorcharm: { name: 'Anchor Charm', icon: 'anchor', text: 'Gain 1 Plating at the start of each combat.' },
  stormjar: { name: 'Storm Jar', icon: 'storm', text: 'Enemies start combat with 1 Soaked.' },
  ink: { name: "Cartographer's Ink", icon: 'chart', text: 'Shop prices are 20% lower.' },
  drownedkey: { name: 'Drowned Key', icon: 'key', text: 'Treasure rooms also grant 40 gold.' },
  abacus: { name: 'Pearl Abacus', icon: 'pearl', text: 'Gain 25% more gold from combat.' },
  foghorn: { name: 'Little Foghorn', icon: 'horn', text: 'Enemies start combat with 1 Weak.' },
};

// ---- Potions (consumables, 3 belt slots) -----------------------------------
export const POTIONS = {
  draught: { name: 'Pearl Draught', icon: 'flask', target: 'self', text: 'Heal 12 HP.', eff: { heal: 12 } },
  tonic: { name: 'Bell Tonic', icon: 'flask', target: 'self', text: 'Gain 2 Strength.', eff: { strength: 2 } },
  elixir: { name: 'Salt Elixir', icon: 'flask', target: 'self', text: 'Gain 12 Block.', eff: { block: 12 } },
  surge: { name: 'Tide Surge', icon: 'flask', target: 'self', text: 'Gain 2 Energy.', eff: { energy: 2 } },
  brineflask: { name: 'Brine Flask', icon: 'flask', target: 'enemy', text: 'Apply 6 Bleed and 2 Soaked.', eff: { bleed: 6, soaked: 2 } },
  stormbottle: { name: 'Storm in a Bottle', icon: 'flask', target: 'all', text: 'Deal 12 damage to ALL enemies.', eff: { dmg: 12, aoe: 1 } },
};

// ---- Creatures --------------------------------------------------------------
// moves: attack (value, optional hits), defend (block), buff (strength),
// debuff (status applied to you), attackDebuff (both). w = weight.
const M = (kind, value, w, extra) => ({ kind, value, w, ...(extra || {}) });

export const ENEMIES = {
  siltcrab: { name: 'Siltcrab', art: 'crab', hp: [24, 30], moves: [M('attack', 6, 3), M('defend', 7, 2), M('attack', 4, 2, { hits: 2 })] },
  belljelly: { name: 'Bell Jelly', art: 'jelly', hp: [20, 27], moves: [M('attack', 5, 3), M('debuff', 1, 2, { status: 'weak' }), M('attack', 8, 2)] },
  kelphound: { name: 'Kelp Hound', art: 'hound', hp: [26, 34], moves: [M('attack', 7, 3), M('attack', 4, 2, { hits: 2 }), M('buff', 2, 1)] },
  glasseel: { name: 'Glass Eel', art: 'eel', hp: [22, 29], moves: [M('attack', 9, 2), M('attack', 5, 3), M('debuff', 1, 1, { status: 'frail' })] },
  saltwraith: { name: 'Salt Wraith', art: 'wraith', hp: [27, 35], moves: [M('attack', 7, 3), M('debuff', 2, 2, { status: 'soaked' }), M('attack', 11, 1)] },
  barnaclebrute: { name: 'Barnacle Brute', art: 'brute', hp: [40, 50], moves: [M('attack', 10, 3), M('defend', 11, 2), M('attack', 6, 1, { hits: 2 })] },
  acolyte: { name: 'Drowned Acolyte', art: 'acolyte', hp: [29, 37], moves: [M('attack', 6, 2), M('buff', 2, 2), M('attackDebuff', 5, 2, { status: 'weak' })] },
  lanternfish: { name: 'Lanternfish Revenant', art: 'fish', hp: [24, 32], moves: [M('attack', 8, 3), M('debuff', 1, 2, { status: 'frail' }), M('defend', 8, 1)] },
};

export const ELITES = {
  guardian: { name: 'Cathedral Guardian', art: 'golem', hp: [86, 98], moves: [M('attack', 12, 3), M('defend', 14, 2), M('attack', 7, 2, { hits: 2 }), M('buff', 2, 1)] },
  widow: { name: 'Widow of the Ninth Bell', art: 'widow', hp: [76, 90], moves: [M('attack', 10, 3), M('debuff', 2, 2, { status: 'soaked' }), M('attackDebuff', 8, 2, { status: 'weak' }), M('buff', 3, 1)] },
};

export const BOSS = {
  id: 'vesper', name: 'Vesper, the Bell Below', art: 'boss', hp: [176, 176],
  moves: [M('attack', 12, 3), M('attack', 6, 2, { hits: 3 }), M('defend', 16, 1), M('debuff', 2, 2, { status: 'frail' }), M('buff', 2, 1)],
  // Below half health Vesper cracks open: stronger, faster, meaner.
  phase2: [M('attack', 15, 3), M('attack', 7, 3, { hits: 3 }), M('attackDebuff', 11, 2, { status: 'soaked' }), M('buff', 2, 1)],
};

// ---- Chart-room events -------------------------------------------------------
// eff keys the engine understands: gold, heal, hurt, maxHp, card (random
// reward card), relic, potion, removeRandom, upgradeRandom, nothing.
export const EVENTS = [
  {
    id: 'shrine', title: 'The Shrine of Low Water',
    text: 'A shrine of stacked shells, dry at the centre of a flooded hall. Someone has left an offering bowl of pearl dust — and a warning scratched in salt.',
    choices: [
      { label: 'Take the pearl dust', hint: 'Gain 45 gold', eff: { gold: 45 }, result: 'The dust is heavier than it looks. The warning, unread, dissolves behind you.' },
      { label: 'Leave an offering of blood', hint: 'Lose 6 HP, gain a relic', eff: { hurt: 6, relic: 1 }, result: 'The shells click like small bells. Something old settles into your pack.' },
      { label: 'Rest in the dry circle', hint: 'Heal 10 HP', eff: { heal: 10 }, result: 'For a while the water keeps its distance. You breathe like a person again.' },
    ],
  },
  {
    id: 'ferryman', title: 'The Ferryman of Charts',
    text: 'A figure poles a raft of bound maps across the stairwell lake. "One page of your atlas for passage," it says. "Or coin. Coin is also a kind of map."',
    choices: [
      { label: 'Pay the fare', hint: 'Pay 35 gold, gain a card', eff: { gold: -35, card: 1 }, result: 'It hands you a chart of a room that has not happened yet. Useful.' },
      { label: 'Tear out a page', hint: 'Remove a random card from your deck', eff: { removeRandom: 1 }, result: 'The raft sighs and moves. Your atlas is lighter, and so are you.' },
      { label: 'Swim', hint: 'Lose 8 HP', eff: { hurt: 8 }, result: 'The water is full of hands that only want to help. You decline, at cost.' },
    ],
  },
  {
    id: 'choir', title: 'The Sunken Choir',
    text: 'Nine drowned singers hold one endless note in a glass chapel. The harmony gets into your teeth, your ribs, the ink of your charts.',
    choices: [
      { label: 'Sing the tenth part', hint: 'Upgrade a random card', eff: { upgradeRandom: 1 }, result: 'Your voice finds the missing note. Something in your deck rings truer.' },
      { label: 'Cover your ears and search', hint: 'Gain a potion', eff: { potion: 1 }, result: 'Behind the organ: a stoppered flask, still fizzing with tide.' },
      { label: 'Listen until it ends', hint: 'Lose 5 HP, gain 60 gold', eff: { hurt: 5, gold: 60 }, result: 'It does not end. But the collection plate, when it drifts by, is full.' },
    ],
  },
  {
    id: 'mirror', title: 'The Glass Mirror',
    text: 'A mirror of green sea-glass shows you a cartographer one floor deeper: older, salt-crusted, holding a deck you almost recognise.',
    choices: [
      { label: 'Trade decks with her', hint: 'Gain a card, lose 4 HP', eff: { card: 1, hurt: 4 }, result: 'Her hand is cold. The card she gives you is warm. Fair trade.' },
      { label: 'Ask her the way down', hint: 'Gain 8 max HP', eff: { maxHp: 8 }, result: 'She points at your heart, then down. You understand more than you wanted.' },
      { label: 'Walk on', hint: 'Nothing happens', eff: {}, result: 'She watches you go, the way you will watch someone else, later.' },
    ],
  },
  {
    id: 'wreck', title: 'The Wreck of the Ninth Bell',
    text: 'A bell-ship broke here long ago, spilling cargo across the steps: crates, casks, and a captain\'s chest chained to the rail.',
    choices: [
      { label: 'Force the captain\'s chest', hint: 'Gain a relic, lose 7 HP', eff: { relic: 1, hurt: 7 }, result: 'The chain bites, the lid gives. Worth it. Probably.' },
      { label: 'Salvage the crates', hint: 'Gain 55 gold', eff: { gold: 55 }, result: 'Salt, glass, brass — all of it spends the same up above.' },
      { label: 'Drink from a cask', hint: 'Heal 14 HP or lose 6 HP', eff: { gambleHeal: 1 }, result: 'It tastes of orchards and low tide.' },
    ],
  },
  {
    id: 'tidepool', title: 'The Reading Pool',
    text: 'A still pool reflects not the ceiling but tomorrow\'s tide table, written in light. Your name appears in the margin, twice.',
    choices: [
      { label: 'Copy the table', hint: 'Gain a card', eff: { card: 1 }, result: 'The ink dries into a shape your hands already know how to play.' },
      { label: 'Drink the reflection', hint: 'Heal 12 HP', eff: { heal: 12 }, result: 'Tomorrow tastes faintly of mint and mercy.' },
      { label: 'Stir the water', hint: 'Gain 30 gold, lose 3 HP', eff: { gold: 30, hurt: 3 }, result: 'Coins surface like startled fish. So does something with teeth.' },
    ],
  },
];

export const STATUS_INFO = {
  soaked: { name: 'Soaked', text: 'Takes 50% more damage from attacks.' },
  weak: { name: 'Weak', text: 'Deals 25% less attack damage.' },
  frail: { name: 'Frail', text: 'Gains 25% less Block.' },
  bleed: { name: 'Bleed', text: 'Loses HP equal to Bleed at the start of its turn, then Bleed drops by 1.' },
  strength: { name: 'Strength', text: 'Attacks deal extra damage per hit.' },
  thorns: { name: 'Thorns', text: 'Attackers take damage when they hit.' },
  regen: { name: 'Regen', text: 'Heals at the start of each turn.' },
  plating: { name: 'Plating', text: 'Gains Block at the start of each turn.' },
};
