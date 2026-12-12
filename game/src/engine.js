// Tideglass — the pure game engine. No DOM, no timers, no network: a run is
// a plain object, every rule mutates it and returns a list of events the UI
// turns into floating numbers, shakes and sounds. The same module is
// imported by the Node playtest, which auto-plays hundreds of full runs to
// check balance and hunt crashes.

import { makeRng } from './random.js';
import { CARDS, STARTER_DECK, REWARD_POOL, RELICS, POTIONS, ENEMIES, ELITES, BOSS, EVENTS, cardView } from './data.js';

export const MAP_ROWS = 15; // 14 charted floors + Vesper's bell chamber
export const MAX_ENERGY = 3;
export const HAND_SIZE = 5;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ---------------------------------------------------------------------------
// Run creation and the branching chart (map)
// ---------------------------------------------------------------------------

export function createRun(seedText) {
  const rng = makeRng(seedText);
  const run = {
    seed: seedText, rng,
    hp: 80, maxHp: 80, gold: 99,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], potions: [null, null, null],
    map: genMap(rng), currentId: null, visited: [],
    phase: 'map', combat: null, reward: null, shop: null,
    event: null, eventResult: null, treasure: null, restDone: false,
    removeCost: 75,
    stats: { kills: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, turns: 0, elites: 0, floors: 0 },
    log: [],
  };
  run.log.push(`The descent begins. Seed ${seedText}.`);
  return run;
}

function nodeType(rng, row) {
  if (row === 0) return 'battle';
  if (row === MAP_ROWS - 1) return 'boss';
  if (row === 7) return 'treasure';
  if (row === MAP_ROWS - 2) return 'rest';
  const entries = [
    { w: 52, type: 'battle' }, { w: 16, type: 'event' },
    { w: 9, type: 'rest' }, { w: 8, type: 'shop' },
  ];
  if (row >= 3) entries.push({ w: 11, type: 'elite' });
  if (row >= 4 && row !== 6 && row !== 8) entries.push({ w: 4, type: 'treasure' });
  return rng.weighted(entries).type;
}

export function genMap(rng) {
  const rows = [];
  for (let row = 0; row < MAP_ROWS; row++) {
    const count = row === MAP_ROWS - 1 ? 1 : row === 0 ? 3 : rng.range(3, 4);
    const nodes = [];
    for (let col = 0; col < count; col++) {
      nodes.push({
        id: `r${row}c${col}`, row, col,
        x: count === 1 ? 0.5 : 0.14 + (0.72 * col) / (count - 1) + rng.range(-3, 3) / 100,
        type: nodeType(rng, row), edges: [],
      });
    }
    rows.push(nodes);
  }
  // Edges: each node reaches the 1–2 nearest rooms above; then guarantee
  // every room above can actually be reached from below.
  for (let row = 0; row < MAP_ROWS - 1; row++) {
    const here = rows[row], above = rows[row + 1];
    for (const node of here) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.edges.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.edges.push(sorted[1].id);
    }
    for (const target of above) {
      if (!here.some((n) => n.edges.includes(target.id))) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.edges.push(target.id);
      }
    }
  }
  return rows.flat();
}

export function nodeById(run, id) { return run.map.find((n) => n.id === id); }
export function currentNode(run) { return run.currentId ? nodeById(run, run.currentId) : null; }
export function floorOf(run) { const n = currentNode(run); return n ? n.row + 1 : 0; }

export function reachableIds(run) {
  const cur = currentNode(run);
  if (!cur) return run.map.filter((n) => n.row === 0).map((n) => n.id);
  return cur.edges.slice();
}

// Step into a room. Sets run.phase and builds whatever the room holds.
export function enterNode(run, id) {
  if (!reachableIds(run).includes(id)) return { ok: false, reason: 'not reachable' };
  const node = nodeById(run, id);
  run.currentId = id;
  run.visited.push(id);
  run.stats.floors = Math.max(run.stats.floors, node.row + 1);
  run.eventResult = null; run.restDone = false;
  switch (node.type) {
    case 'battle': case 'elite': case 'boss':
      startCombat(run, node.type); break;
    case 'shop': run.shop = genShop(run); run.phase = 'shop'; break;
    case 'rest': run.phase = 'rest'; break;
    case 'event': run.event = run.rng.pick(EVENTS); run.phase = 'event'; break;
    case 'treasure': {
      const relic = randomRelic(run);
      run.treasure = { relic, gold: run.relics.includes('drownedkey') ? 40 : 0 };
      run.phase = 'treasure'; break;
    }
  }
  return { ok: true, node };
}

function backToMap(run) {
  run.combat = null; run.reward = null; run.shop = null;
  run.event = null; run.treasure = null;
  run.phase = run.hp <= 0 ? 'defeat' : 'map';
}

// ---------------------------------------------------------------------------
// Combat setup
// ---------------------------------------------------------------------------

function scaleHp(base, floor) { return Math.round(base * (1 + Math.max(0, floor - 1) * 0.03)); }

function makeEnemy(run, def, id, floor, kind) {
  const hp = scaleHp(run.rng.range(def.hp[0], def.hp[1]), kind === 'battle' ? floor : 1);
  return {
    id, name: def.name, art: def.art, kind,
    hp, maxHp: hp, block: 0,
    status: { soaked: 0, weak: 0, bleed: 0, frail: 0, strength: 0 },
    intent: null, phase2: false, def,
  };
}

function pickEncounter(run, floor) {
  const ids = Object.keys(ENEMIES);
  const pool = floor <= 2 ? ids.slice(0, 5) : ids;
  let count = 1;
  if (floor >= 3) count = run.rng.weighted([{ w: 58, n: 1 }, { w: 36, n: 2 }, { w: 6, n: 3 }]).n;
  if (floor >= 9) count = run.rng.weighted([{ w: 40, n: 1 }, { w: 48, n: 2 }, { w: 12, n: 3 }]).n;
  if (floor <= 2 && run.rng.chance(0.2)) count = 2;
  const out = [];
  for (let i = 0; i < count; i++) {
    const id = run.rng.pick(pool);
    out.push(makeEnemy(run, ENEMIES[id], id, floor, 'battle'));
  }
  return out;
}

export function startCombat(run, kind) {
  const floor = floorOf(run);
  let enemies;
  if (kind === 'boss') enemies = [makeEnemy(run, BOSS, BOSS.id, floor, 'boss')];
  else if (kind === 'elite') {
    const id = run.rng.pick(Object.keys(ELITES));
    enemies = [makeEnemy(run, ELITES[id], id, floor, 'elite')];
    if (floor >= 10 && run.rng.chance(0.35)) enemies.push(makeEnemy(run, ENEMIES[run.rng.pick(Object.keys(ENEMIES))], 'escort', floor, 'battle'));
  } else enemies = pickEncounter(run, floor);

  const has = (r) => run.relics.includes(r);
  for (const e of enemies) {
    if (has('stormjar')) e.status.soaked += 1;
    if (has('foghorn')) e.status.weak += 1;
    chooseIntent(run, e);
  }
  run.combat = {
    kind, floor, turn: 0,
    energy: 0, maxEnergy: MAX_ENERGY,
    block: has('buoy') ? 8 : 0,
    status: { soaked: 0, weak: 0, bleed: 0, frail: 0, strength: 0, thorns: 0, regen: 0, plating: has('anchorcharm') ? 1 : 0 },
    drawPerTurn: 0, energyPerTurn: 0, powers: [],
    draw: run.rng.shuffle(run.deck), hand: [], discard: [], exhaust: [],
    enemies, firstAttackUsed: false, over: false,
  };
  run.phase = 'combat';
  run.log.push(kind === 'boss' ? 'Vesper, the Bell Below, rises to meet you.'
    : kind === 'elite' ? `An elite bars the way: ${enemies[0].name}.`
    : `Floor ${floor}: ${enemies.map((e) => e.name).join(', ')}.`);
  beginPlayerTurn(run, []);
  return run.combat;
}

function chooseIntent(run, enemy) {
  const moves = enemy.kind === 'boss' && enemy.phase2 ? BOSS.phase2 : enemy.def.moves;
  const floorBonus = enemy.kind === 'battle' ? Math.floor(Math.max(0, floorOf(run) - 1) / 4) : 0;
  const move = run.rng.weighted(moves);
  enemy.intent = {
    kind: move.kind, hits: move.hits || 1, status: move.status || null,
    value: move.value + (move.kind === 'attack' || move.kind === 'attackDebuff' ? floorBonus : 0),
  };
}

// Damage one hit will actually deal, after Strength / Weak / Soaked.
export function attackDamage(base, attackerStatus, defenderStatus) {
  let dmg = base + (attackerStatus.strength || 0);
  if (attackerStatus.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (defenderStatus.soaked > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

export function intentView(run, enemy) {
  const it = enemy.intent;
  if (!it) return { kind: 'none', label: '—', detail: '' };
  if (it.kind === 'attack' || it.kind === 'attackDebuff') {
    const per = attackDamage(it.value, enemy.status, run.combat.status);
    return {
      kind: 'attack', value: per, hits: it.hits,
      label: it.hits > 1 ? `${per}×${it.hits}` : `${per}`,
      detail: it.kind === 'attackDebuff' ? `Attack + ${it.status}` : 'Attack',
    };
  }
  if (it.kind === 'defend') return { kind: 'defend', value: it.value, label: `${it.value}`, detail: 'Block' };
  if (it.kind === 'buff') return { kind: 'buff', value: it.value, label: `+${it.value}`, detail: 'Strength' };
  return { kind: 'debuff', value: it.value, label: `${it.value}`, detail: it.status };
}

// ---------------------------------------------------------------------------
// Turn flow
// ---------------------------------------------------------------------------

function drawCards(run, n, events) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.draw.length === 0) {
      if (c.discard.length === 0) break;
      c.draw = run.rng.shuffle(c.discard);
      c.discard = [];
      events.push({ type: 'shuffle' });
    }
    if (c.hand.length < 10) c.hand.push(c.draw.pop());
    else c.discard.push(c.draw.pop());
  }
}

function beginPlayerTurn(run, events) {
  const c = run.combat;
  c.turn += 1;
  run.stats.turns += 1;
  // Bleed ticks before anything else; it can end the run.
  if (c.status.bleed > 0) {
    run.hp -= c.status.bleed;
    events.push({ type: 'bleed', target: 'player', amount: c.status.bleed });
    c.status.bleed -= 1;
    if (run.hp <= 0) { run.hp = 0; c.over = true; run.phase = 'defeat'; return; }
  }
  c.block = 0;
  if (c.status.regen > 0) {
    const healed = Math.min(c.status.regen, run.maxHp - run.hp);
    run.hp += healed;
    if (healed > 0) events.push({ type: 'heal', target: 'player', amount: healed });
  }
  if (c.status.plating > 0) c.block += c.status.plating;
  c.energy = c.maxEnergy + c.energyPerTurn;
  if (c.turn === 1 && run.relics.includes('tidepearl')) c.energy += 1;
  if (c.turn % 3 === 0 && run.relics.includes('moondial')) c.energy += 1;
  let draw = HAND_SIZE + c.drawPerTurn;
  if (c.turn === 1 && run.relics.includes('compass')) draw += 1;
  drawCards(run, draw, events);
}

function tickDown(status, keys) {
  for (const k of keys) if (status[k] > 0) status[k] -= 1;
}

// Apply an effect bag. `source` is 'card' or 'potion'; targetIdx may be null.
function applyEffect(run, eff, targetIdx, events, source) {
  const c = run.combat;
  const targets = eff.aoe
    ? c.enemies.map((e, i) => [e, i]).filter(([e]) => e.hp > 0)
    : targetIdx !== null && c.enemies[targetIdx] && c.enemies[targetIdx].hp > 0
      ? [[c.enemies[targetIdx], targetIdx]] : [];

  if (eff.dmg) {
    for (const [enemy, idx] of targets) {
      for (let hit = 0; hit < (eff.hits || 1); hit++) {
        if (enemy.hp <= 0) break;
        let base = eff.dmg;
        if (source === 'card' && !c.firstAttackUsed && run.relics.includes('clapper')) {
          base += 4; c.firstAttackUsed = true;
        }
        const raw = attackDamage(base, c.status, enemy.status);
        const blocked = Math.min(enemy.block, raw);
        enemy.block -= blocked;
        const dealt = raw - blocked;
        enemy.hp -= dealt;
        run.stats.damageDealt += dealt;
        events.push({ type: 'damage', target: idx, amount: dealt, blocked, killed: enemy.hp <= 0 });
        if (enemy.hp <= 0) { run.stats.kills += 1; run.log.push(`${enemy.name} dissolves into the tide.`); }
        checkBossPhase(run, enemy, events);
      }
    }
    if (source === 'card') c.firstAttackUsed = true;
  }
  for (const [enemy, idx] of targets) {
    if (enemy.hp <= 0) continue;
    for (const k of ['soaked', 'weak', 'bleed', 'frail']) {
      if (eff[k]) { enemy.status[k] += eff[k]; events.push({ type: 'status', target: idx, status: k, amount: eff[k] }); }
    }
  }
  if (eff.block) {
    const gained = c.status.frail > 0 ? Math.floor(eff.block * 0.75) : eff.block;
    c.block += gained;
    events.push({ type: 'block', target: 'player', amount: gained });
  }
  if (eff.strength) { c.status.strength += eff.strength; events.push({ type: 'status', target: 'player', status: 'strength', amount: eff.strength }); }
  if (eff.thorns) c.status.thorns += eff.thorns;
  if (eff.regen) c.status.regen += eff.regen;
  if (eff.plating) c.status.plating += eff.plating;
  if (eff.drawPerTurn) c.drawPerTurn += eff.drawPerTurn;
  if (eff.energyPerTurn) c.energyPerTurn += eff.energyPerTurn;
  if (eff.draw) drawCards(run, eff.draw, events);
  if (eff.energy) { c.energy += eff.energy; events.push({ type: 'energy', amount: eff.energy }); }
  if (eff.heal) {
    const healed = Math.min(eff.heal, run.maxHp - run.hp);
    run.hp += healed;
    events.push({ type: 'heal', target: 'player', amount: healed });
  }
  if (eff.gold) { run.gold += eff.gold; run.stats.goldEarned += eff.gold; }
  if (eff.selfDmg) { run.hp -= eff.selfDmg; events.push({ type: 'damage', target: 'player', amount: eff.selfDmg }); }
  if (eff.weakSelf) c.status.weak += eff.weakSelf;
  if (eff.frailSelf) c.status.frail += eff.frailSelf;
  if (eff.soakedSelf) c.status.soaked += eff.soakedSelf;
}

function checkBossPhase(run, enemy, events) {
  if (enemy.kind === 'boss' && !enemy.phase2 && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
    enemy.phase2 = true;
    enemy.status.strength += 3;
    enemy.block += 20;
    chooseIntent(run, enemy);
    events.push({ type: 'bossPhase', target: run.combat.enemies.indexOf(enemy) });
    run.log.push('Vesper cracks open — the bell inside is ringing itself now.');
  }
}

function combatWon(run) { return run.combat.enemies.every((e) => e.hp <= 0); }

function finishCombat(run, events) {
  const c = run.combat;
  c.over = true;
  if (run.relics.includes('locket')) run.hp = Math.min(run.maxHp, run.hp + 2);
  if (c.kind === 'boss') {
    run.phase = 'victory';
    run.log.push('The Bell Below falls silent. The tide, for once, waits for you.');
    events.push({ type: 'victory' });
    return;
  }
  if (c.kind === 'elite') run.stats.elites += 1;
  let gold = c.kind === 'elite' ? run.rng.range(28, 42) : run.rng.range(12, 22) + c.floor;
  if (run.relics.includes('abacus')) gold = Math.round(gold * 1.25);
  run.gold += gold; run.stats.goldEarned += gold;
  run.reward = {
    gold, kind: c.kind,
    cards: rollRewardCards(run, c.kind === 'elite' ? 0.35 : 0.12),
    relic: c.kind === 'elite' ? randomRelic(run) : null,
    potion: run.rng.chance(0.4) ? run.rng.pick(Object.keys(POTIONS)) : null,
    picked: false,
  };
  run.phase = 'reward';
  events.push({ type: 'reward', gold });
}

export function playCard(run, handIdx, targetIdx = null) {
  const c = run.combat;
  if (!c || c.over || run.phase !== 'combat') return { ok: false, reason: 'no combat' };
  const inst = c.hand[handIdx];
  if (!inst) return { ok: false, reason: 'no card' };
  const view = cardView(inst);
  if (view.cost > c.energy) return { ok: false, reason: 'not enough energy' };
  if (view.target === 'enemy' && (targetIdx === null || !c.enemies[targetIdx] || c.enemies[targetIdx].hp <= 0)) {
    return { ok: false, reason: 'needs a target' };
  }
  c.energy -= view.cost;
  c.hand.splice(handIdx, 1);
  run.stats.cardsPlayed += 1;
  const events = [{ type: 'play', card: view.id, name: view.name }];
  applyEffect(run, view.eff, targetIdx, events, 'card');
  if (view.type === 'power') { c.powers.push({ id: view.id, name: view.name }); c.exhaust.push(inst); }
  else if (view.eff.exhaust) c.exhaust.push(inst);
  else c.discard.push(inst);
  run.log.push(`Played ${view.name}.`);
  if (run.hp <= 0) { run.hp = 0; c.over = true; run.phase = 'defeat'; }
  else if (combatWon(run)) finishCombat(run, events);
  return { ok: true, events, view };
}

export function usePotion(run, slot, targetIdx = null) {
  const c = run.combat;
  const id = run.potions[slot];
  if (!id || !c || c.over) return { ok: false, reason: 'no potion' };
  const def = POTIONS[id];
  if (def.target === 'enemy' && (targetIdx === null || !c.enemies[targetIdx] || c.enemies[targetIdx].hp <= 0)) {
    return { ok: false, reason: 'needs a target' };
  }
  run.potions[slot] = null;
  const events = [{ type: 'potion', name: def.name }];
  applyEffect(run, def.eff, targetIdx, events, 'potion');
  run.log.push(`Drank ${def.name}.`);
  if (combatWon(run)) finishCombat(run, events);
  return { ok: true, events };
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over || run.phase !== 'combat') return { ok: false, reason: 'no combat' };
  const events = [{ type: 'endTurn' }];
  c.discard.push(...c.hand);
  c.hand = [];
  tickDown(c.status, ['weak', 'frail', 'soaked']);

  for (let idx = 0; idx < c.enemies.length; idx++) {
    const enemy = c.enemies[idx];
    if (enemy.hp <= 0) continue;
    // Bleed ticks at the start of the creature's turn.
    if (enemy.status.bleed > 0) {
      enemy.hp -= enemy.status.bleed;
      events.push({ type: 'bleed', target: idx, amount: enemy.status.bleed, killed: enemy.hp <= 0 });
      enemy.status.bleed -= 1;
      if (enemy.hp <= 0) { run.stats.kills += 1; run.log.push(`${enemy.name} bleeds out into the tide.`); continue; }
      checkBossPhase(run, enemy, events);
    }
    enemy.block = 0;
    const it = enemy.intent;
    if (it.kind === 'attack' || it.kind === 'attackDebuff') {
      for (let hit = 0; hit < it.hits; hit++) {
        const raw = attackDamage(it.value, enemy.status, c.status);
        const blocked = Math.min(c.block, raw);
        c.block -= blocked;
        const dealt = raw - blocked;
        run.hp -= dealt;
        events.push({ type: 'enemyAttack', target: 'player', from: idx, amount: dealt, blocked });
        if (c.status.thorns > 0 && enemy.hp > 0) {
          enemy.hp -= c.status.thorns;
          events.push({ type: 'thorns', target: idx, amount: c.status.thorns, killed: enemy.hp <= 0 });
          if (enemy.hp <= 0) { run.stats.kills += 1; break; }
          checkBossPhase(run, enemy, events);
        }
        if (run.hp <= 0) break;
      }
      if (it.kind === 'attackDebuff' && run.hp > 0) {
        c.status[it.status] += 1;
        events.push({ type: 'status', target: 'player', status: it.status, amount: 1 });
      }
    } else if (it.kind === 'defend') {
      const gained = enemy.status.frail > 0 ? Math.floor(it.value * 0.75) : it.value;
      enemy.block += gained;
      events.push({ type: 'block', target: idx, amount: gained });
    } else if (it.kind === 'buff') {
      enemy.status.strength += it.value;
      events.push({ type: 'status', target: idx, status: 'strength', amount: it.value });
    } else if (it.kind === 'debuff') {
      c.status[it.status] += it.value;
      events.push({ type: 'status', target: 'player', status: it.status, amount: it.value });
    }
    tickDown(enemy.status, ['weak', 'frail', 'soaked']);
    if (run.hp <= 0) break;
  }

  if (run.hp <= 0) {
    run.hp = 0; c.over = true; run.phase = 'defeat';
    run.log.push('The tide closes over the chart. Another cartographer, another seed.');
    events.push({ type: 'defeat' });
    return { ok: true, events };
  }
  if (combatWon(run)) { finishCombat(run, events); return { ok: true, events }; }
  for (const enemy of c.enemies) if (enemy.hp > 0) chooseIntent(run, enemy);
  beginPlayerTurn(run, events);
  return { ok: true, events };
}

// ---------------------------------------------------------------------------
// Rewards, shop, rest, events, treasure
// ---------------------------------------------------------------------------

export function rollRewardCards(run, rareBoost = 0) {
  const picks = [];
  const seen = new Set();
  while (picks.length < 3) {
    const roll = run.rng.next();
    const rarity = roll < 0.04 + rareBoost ? 'rare' : roll < 0.42 + rareBoost ? 'uncommon' : 'common';
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !seen.has(id));
    if (!pool.length) continue;
    const id = run.rng.pick(pool);
    seen.add(id);
    picks.push({ id, up: run.rng.chance(0.08) });
  }
  return picks;
}

export function randomRelic(run) {
  const pool = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  return pool.length ? run.rng.pick(pool) : null;
}

export function chooseReward(run, idx) {
  if (run.phase !== 'reward' || !run.reward) return { ok: false };
  const r = run.reward;
  if (idx !== null && r.cards[idx]) {
    run.deck.push(r.cards[idx]);
    run.log.push(`Added ${cardView(r.cards[idx]).name} to the deck.`);
  }
  if (r.relic && !run.relics.includes(r.relic)) {
    run.relics.push(r.relic);
    run.log.push(`Claimed relic: ${RELICS[r.relic].name}.`);
  }
  if (r.potion) {
    const slot = run.potions.indexOf(null);
    if (slot >= 0) run.potions[slot] = r.potion;
  }
  backToMap(run);
  return { ok: true };
}

function shopPrice(run, base) {
  return Math.round(base * (run.relics.includes('ink') ? 0.8 : 1));
}

export function genShop(run) {
  const cards = rollRewardCards(run, 0.1).map((inst) => ({
    inst, price: shopPrice(run, { common: 50, uncommon: 75, rare: 150 }[CARDS[inst.id].rarity] + run.rng.range(-6, 6)),
    sold: false,
  }));
  const relic = randomRelic(run);
  return {
    cards,
    relic: relic ? { id: relic, price: shopPrice(run, 160), sold: false } : null,
    potion: { id: run.rng.pick(Object.keys(POTIONS)), price: shopPrice(run, 50), sold: false },
    removePrice: shopPrice(run, run.removeCost), removed: false,
  };
}

export function buyShop(run, kind, idx = 0) {
  const s = run.shop;
  if (!s || run.phase !== 'shop') return { ok: false, reason: 'no shop' };
  if (kind === 'card') {
    const item = s.cards[idx];
    if (!item || item.sold || run.gold < item.price) return { ok: false, reason: 'cannot buy' };
    run.gold -= item.price; item.sold = true; run.deck.push(item.inst);
    run.log.push(`Bought ${cardView(item.inst).name}.`);
  } else if (kind === 'relic') {
    if (!s.relic || s.relic.sold || run.gold < s.relic.price) return { ok: false, reason: 'cannot buy' };
    run.gold -= s.relic.price; s.relic.sold = true; run.relics.push(s.relic.id);
    run.log.push(`Bought relic: ${RELICS[s.relic.id].name}.`);
  } else if (kind === 'potion') {
    const slot = run.potions.indexOf(null);
    if (s.potion.sold || run.gold < s.potion.price || slot < 0) return { ok: false, reason: 'cannot buy' };
    run.gold -= s.potion.price; s.potion.sold = true; run.potions[slot] = s.potion.id;
  } else if (kind === 'remove') {
    if (s.removed || run.gold < s.removePrice) return { ok: false, reason: 'cannot buy' };
    return { ok: true, needsCardPick: true };
  }
  return { ok: true };
}

export function removeCardAtShop(run, deckIdx) {
  const s = run.shop;
  if (!s || s.removed || run.gold < s.removePrice || !run.deck[deckIdx]) return { ok: false };
  run.gold -= s.removePrice;
  const [gone] = run.deck.splice(deckIdx, 1);
  s.removed = true;
  run.removeCost += 25;
  run.log.push(`The shopkeeper burns ${cardView(gone).name}. The smoke smells of salt.`);
  return { ok: true };
}

export function leaveRoom(run) {
  if (['shop', 'rest', 'treasure', 'event'].includes(run.phase)) backToMap(run);
  return { ok: true };
}

export function restHeal(run) {
  if (run.phase !== 'rest' || run.restDone) return { ok: false };
  const healed = Math.min(Math.round(run.maxHp * 0.3), run.maxHp - run.hp);
  run.hp += healed; run.restDone = true;
  run.log.push(`Rested by a dry lantern. Healed ${healed} HP.`);
  return { ok: true, healed };
}

export function restUpgrade(run, deckIdx) {
  if (run.phase !== 'rest' || run.restDone || !run.deck[deckIdx] || run.deck[deckIdx].up) return { ok: false };
  run.deck[deckIdx] = { ...run.deck[deckIdx], up: true };
  run.restDone = true;
  run.log.push(`Re-inked ${cardView(run.deck[deckIdx]).name} by lantern light.`);
  return { ok: true };
}

export function claimTreasure(run) {
  if (run.phase !== 'treasure' || !run.treasure) return { ok: false };
  const { relic, gold } = run.treasure;
  if (relic && !run.relics.includes(relic)) run.relics.push(relic);
  if (gold) { run.gold += gold; run.stats.goldEarned += gold; }
  run.log.push(relic ? `Opened the chest: ${RELICS[relic].name}.` : 'The chest held only salt water.');
  backToMap(run);
  return { ok: true };
}

export function chooseEvent(run, idx) {
  if (run.phase !== 'event' || !run.event || run.eventResult) return { ok: false };
  const choice = run.event.choices[idx];
  if (!choice) return { ok: false };
  const eff = choice.eff;
  const notes = [];
  if (eff.gold) {
    if (eff.gold < 0 && run.gold < -eff.gold) return { ok: false, reason: 'not enough gold' };
    run.gold += eff.gold;
    if (eff.gold > 0) run.stats.goldEarned += eff.gold;
    notes.push(`${eff.gold > 0 ? '+' : ''}${eff.gold} gold`);
  }
  if (eff.hurt) { run.hp -= eff.hurt; notes.push(`-${eff.hurt} HP`); }
  if (eff.heal) { const h = Math.min(eff.heal, run.maxHp - run.hp); run.hp += h; notes.push(`+${h} HP`); }
  if (eff.maxHp) { run.maxHp += eff.maxHp; run.hp += eff.maxHp; notes.push(`+${eff.maxHp} max HP`); }
  if (eff.card) {
    const inst = rollRewardCards(run, 0.15)[0];
    run.deck.push(inst);
    notes.push(`gained ${cardView(inst).name}`);
  }
  if (eff.relic) {
    const relic = randomRelic(run);
    if (relic) { run.relics.push(relic); notes.push(`gained ${RELICS[relic].name}`); }
    else { run.gold += 50; notes.push('+50 gold (no relics left)'); }
  }
  if (eff.potion) {
    const slot = run.potions.indexOf(null);
    if (slot >= 0) { run.potions[slot] = run.rng.pick(Object.keys(POTIONS)); notes.push('gained a potion'); }
    else { run.gold += 25; notes.push('+25 gold (belt full)'); }
  }
  if (eff.removeRandom && run.deck.length > 5) {
    const i = run.rng.int(run.deck.length);
    notes.push(`lost ${cardView(run.deck[i]).name}`);
    run.deck.splice(i, 1);
  }
  if (eff.upgradeRandom) {
    const pool = run.deck.map((c, i) => [c, i]).filter(([c]) => !c.up);
    if (pool.length) {
      const [, i] = run.rng.pick(pool);
      run.deck[i] = { ...run.deck[i], up: true };
      notes.push(`upgraded ${cardView(run.deck[i]).name}`);
    }
  }
  if (eff.gambleHeal) {
    if (run.rng.chance(0.6)) { const h = Math.min(14, run.maxHp - run.hp); run.hp += h; notes.push(`+${h} HP`); }
    else { run.hp -= 6; notes.push('-6 HP'); }
  }
  run.eventResult = { text: choice.result, notes };
  run.log.push(`${run.event.title}: ${notes.join(', ') || 'walked on'}.`);
  if (run.hp <= 0) { run.hp = 0; run.phase = 'defeat'; }
  return { ok: true, notes };
}

// ---------------------------------------------------------------------------
// Scoring
// ---------------------------------------------------------------------------

export function scoreRun(run) {
  const won = run.phase === 'victory';
  const parts = [
    ['Floors charted', run.stats.floors * 40],
    ['Creatures dissolved', run.stats.kills * 25],
    ['Elites defeated', run.stats.elites * 120],
    ['Relics gathered', run.relics.length * 60],
    ['Gold remaining', run.gold],
    ['Health remaining', Math.max(0, run.hp) * 3],
  ];
  if (won) parts.push(['The Bell Below, silenced', 600]);
  const total = parts.reduce((s, [, v]) => s + v, 0);
  const grade = !won ? (run.stats.floors >= 12 ? 'C' : run.stats.floors >= 8 ? 'D' : 'E')
    : total >= 2100 ? 'S' : total >= 1800 ? 'A' : total >= 1500 ? 'B' : 'C';
  return { total, grade, parts, won };
}

export { cardView, clamp };
