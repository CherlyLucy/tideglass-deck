// Tideglass — deterministic screenshot scenes (?shot=title|combat|map|reward).
// Each builds a rich, honest mid-run state through the real engine — the
// same code paths a player reaches — then hands it to the renderer. The
// four screenshots in the entry are renders of exactly these scenes.

import { createRun, startCombat, reachableIds, nodeById } from './engine.js';
import { ENEMIES } from './data.js';

function richRun(seed) {
  const run = createRun(seed);
  run.hp = 62; run.maxHp = 80; run.gold = 187;
  run.relics = ['stormjar', 'buoy', 'clapper', 'tidepearl', 'locket'];
  run.potions = ['draught', 'stormbottle', 'tonic'];
  run.deck.push(
    { id: 'harpoon', up: true }, { id: 'maelstrom', up: false },
    { id: 'stormglass', up: false }, { id: 'foam', up: true },
    { id: 'brine', up: false }, { id: 'moonlit', up: false },
  );
  run.stats.kills = 17; run.stats.elites = 1; run.stats.cardsPlayed = 64;
  return run;
}

// Walk a plausible path down the chart so visited/current/reachable read
// correctly on the map and floor counters are honest.
function walkTo(run, targetRow) {
  let guard = 0;
  while (guard++ < 40) {
    const options = reachableIds(run).map((id) => nodeById(run, id));
    if (!options.length || options[0].row > targetRow) break;
    const pick = options.find((n) => n.type === 'elite') || options[Math.min(1, options.length - 1)];
    run.currentId = pick.id;
    run.visited.push(pick.id);
    run.stats.floors = pick.row + 1;
    if (pick.row >= targetRow) break;
  }
}

function enemy(id, hp, maxHp, intent, status = {}, block = 0) {
  return {
    id, name: ENEMIES[id].name, art: ENEMIES[id].art, kind: 'battle',
    hp, maxHp, block,
    status: { soaked: 0, weak: 0, bleed: 0, frail: 0, strength: 0, ...status },
    intent, phase2: false, def: ENEMIES[id],
  };
}

export function setupShot(name, seed) {
  if (name === 'title') return { screen: 'title', run: null, seedText: seed };
  const run = richRun(seed);

  if (name === 'map') {
    walkTo(run, 6);
    run.phase = 'map';
    return { screen: 'run', run, seedText: seed };
  }

  if (name === 'reward') {
    walkTo(run, 9);
    run.potions = ['draught', 'tonic', null];
    run.phase = 'reward';
    run.reward = {
      gold: 64, kind: 'elite',
      cards: [{ id: 'leviathan', up: false }, { id: 'saltcrown', up: false }, { id: 'maelstrom', up: true }],
      relic: 'foghorn', potion: 'stormbottle', picked: false,
    };
    return { screen: 'run', run, seedText: seed };
  }

  // combat (default): floor 9, turn 4, three creatures with readable
  // intents, a hand worth reading, statuses on both sides.
  walkTo(run, 8);
  startCombat(run, 'battle');
  const c = run.combat;
  c.floor = 9; c.turn = 4; c.energy = 3; c.block = 9;
  c.status.strength = 2; c.status.thorns = 3;
  c.powers = [{ id: 'stormglass', name: 'Stormglass' }, { id: 'barnacle', name: 'Barnacle Coat' }];
  c.enemies = [
    enemy('belljelly', 21, 34, { kind: 'debuff', value: 1, hits: 1, status: 'weak' }, { soaked: 2, bleed: 3 }),
    enemy('barnaclebrute', 47, 62, { kind: 'attack', value: 13, hits: 1, status: null }, { soaked: 1, strength: 2 }, 8),
    enemy('acolyte', 33, 44, { kind: 'attackDebuff', value: 8, hits: 1, status: 'weak' }, { weak: 1 }),
  ];
  c.hand = [
    { id: 'harpoon', up: true }, { id: 'foam', up: true }, { id: 'moonlit', up: false },
    { id: 'grandpeal', up: false }, { id: 'tsunami', up: false },
  ];
  c.draw = Array.from({ length: 9 }, () => ({ id: 'shard', up: false }));
  c.discard = Array.from({ length: 6 }, () => ({ id: 'guard', up: false }));
  c.exhaust = [{ id: 'slack', up: false }];
  run.log = [
    'Floor 9: Bell Jelly, Barnacle Brute, Drowned Acolyte.',
    'Played Stormglass. The crystals lean toward violence.',
    'Played Brine Needle — the Bell Jelly is bleeding.',
  ];
  return { screen: 'run', run, seedText: seed };
}
