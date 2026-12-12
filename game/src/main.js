// Tideglass — bootstrap and input. Owns the UI state (screen, selected
// card, armed potion, open overlay), delegates every click through
// data-action attributes, maps the keyboard, and turns engine events into
// floating numbers, shakes, toasts and synthesized sound.

import {
  createRun, enterNode, playCard, usePotion, endTurn, chooseReward,
  buyShop, removeCardAtShop, leaveRoom, restHeal, restUpgrade,
  claimTreasure, chooseEvent, cardView,
} from './engine.js';
import { POTIONS, RELICS } from './data.js';
import { renderApp } from './ui.js';
import { setupShot } from './shots.js';
import { randomSeedText } from './random.js';
import { ensureAudio, toggleMute, isMuted, sfx } from './audio.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seedParam = params.get('seed');

const state = {
  screen: 'title', run: null,
  seedText: seedParam || randomSeedText(),
  selected: null, armedPotion: null, overlay: null, pickUpgrade: false,
  muted: false,
};
if (shot) Object.assign(state, setupShot(shot, seedParam || 'salt-bell-101'));

const app = document.getElementById('app');
const fx = document.getElementById('fx');
const toastEl = document.getElementById('toast');
const statusEl = document.getElementById('status');
let toastTimer = 0;

function render() {
  app.innerHTML = renderApp(state);
  const run = state.run;
  statusEl.textContent = state.screen === 'title'
    ? 'Tideglass title screen. Begin the descent to start a run.'
    : `Floor ${Math.max(1, run.stats.floors)}, health ${run.hp} of ${run.maxHp}, ${run.gold} gold, phase ${run.phase}.`;
}

function toast(text, ms = 2400) {
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms);
}

function floatAt(el, text, cls = '') {
  if (!el) return;
  const r = el.getBoundingClientRect();
  const div = document.createElement('div');
  div.className = `float ${cls}`;
  div.textContent = text;
  div.style.left = `${r.left + r.width / 2 + (Math.random() * 36 - 18)}px`;
  div.style.top = `${r.top + r.height * 0.32}px`;
  fx.appendChild(div);
  setTimeout(() => div.remove(), 1150);
}

const enemyEl = (i) => app.querySelector(`[data-enemy="${i}"]`);
const playerEl = () => app.querySelector('[data-player]');

// Engine events -> juice. Called after render so elements exist.
function presentEvents(events = []) {
  let delay = 0;
  for (const ev of events) {
    const at = (fn) => setTimeout(fn, delay);
    if (ev.type === 'damage' && ev.target !== 'player') {
      at(() => { floatAt(enemyEl(ev.target), ev.amount > 0 ? `-${ev.amount}` : 'Blocked'); enemyEl(ev.target)?.classList.add('shake'); });
      sfx.attack();
    } else if ((ev.type === 'damage' || ev.type === 'enemyAttack') && ev.target === 'player') {
      if (ev.amount > 0) { at(() => { floatAt(playerEl(), `-${ev.amount}`); playerEl()?.classList.add('shake'); }); sfx.hurt(); }
      else if (ev.blocked > 0) at(() => floatAt(playerEl(), 'Blocked', 'block'));
    } else if (ev.type === 'bleed') {
      at(() => floatAt(ev.target === 'player' ? playerEl() : enemyEl(ev.target), `-${ev.amount} bleed`, 'status'));
    } else if (ev.type === 'thorns') {
      at(() => floatAt(enemyEl(ev.target), `-${ev.amount} thorns`, 'status'));
    } else if (ev.type === 'block') {
      at(() => floatAt(ev.target === 'player' ? playerEl() : enemyEl(ev.target), `+${ev.amount} Block`, 'block'));
      if (ev.target === 'player') sfx.block();
    } else if (ev.type === 'heal' && ev.amount > 0) {
      at(() => floatAt(playerEl(), `+${ev.amount} HP`, 'heal')); sfx.heal();
    } else if (ev.type === 'status') {
      at(() => floatAt(ev.target === 'player' ? playerEl() : enemyEl(ev.target),
        `${ev.status} +${ev.amount}`, 'status'));
    } else if (ev.type === 'bossPhase') {
      toast('Vesper cracks open — the bell inside rings itself now!', 3200); sfx.phase();
    } else if (ev.type === 'reward') {
      sfx.coin();
    } else if (ev.type === 'victory') {
      sfx.victory();
    } else if (ev.type === 'defeat') {
      sfx.defeat();
    }
    delay += 90;
  }
  if (state.run?.phase === 'victory') sfx.victory();
  if (state.run?.phase === 'defeat') sfx.defeat();
}

function startRun(seedText) {
  state.seedText = (seedText || '').trim() || randomSeedText();
  state.run = createRun(state.seedText);
  state.screen = 'run';
  state.selected = null; state.armedPotion = null; state.overlay = null; state.pickUpgrade = false;
  render();
  toast(`The descent begins — seed ${state.seedText}. Choose your first room.`);
  sfx.bellCard();
}

function afterAction(result, sound) {
  state.selected = null; state.armedPotion = null;
  render();
  if (result?.events) presentEvents(result.events);
  else if (sound) sound();
}

function tryPlayCard(idx) {
  const run = state.run;
  const inst = run.combat.hand[idx];
  if (!inst) return;
  const view = cardView(inst);
  if (view.cost > run.combat.energy) { toast(`Not enough Energy for ${view.name} (cost ${view.cost}).`); sfx.error(); return; }
  if (view.target === 'enemy') {
    state.selected = state.selected === idx ? null : idx;
    state.armedPotion = null;
    render(); sfx.select();
    return;
  }
  const result = playCard(run, idx, null);
  if (result.ok) { sfx.card(); if (view.motif === 'bell') sfx.bellCard(); afterAction(result); }
}

function tryTarget(idx) {
  const run = state.run;
  if (state.armedPotion !== null) {
    const result = usePotion(run, state.armedPotion, idx);
    if (result.ok) { sfx.potion(); afterAction(result); }
    return;
  }
  if (state.selected !== null) {
    const view = cardView(run.combat.hand[state.selected]);
    const result = playCard(run, state.selected, idx);
    if (result.ok) { sfx.card(); if (view.motif === 'bell') sfx.bellCard(); afterAction(result); }
  }
}

const actions = {
  'start': () => startRun(document.getElementById('seed-input')?.value ?? state.seedText),
  'new-seed': () => { state.seedText = randomSeedText(); render(); sfx.click(); },
  'mute': () => { ensureAudio(); state.muted = toggleMute(); render(); toast(state.muted ? 'Sound off.' : 'Sound on.'); },
  'overlay-deck': () => { state.overlay = 'deck'; render(); sfx.click(); },
  'overlay-map': () => { state.overlay = 'map'; render(); sfx.click(); },
  'overlay-help': () => { state.overlay = 'help'; render(); sfx.click(); },
  'close-overlay': () => { state.overlay = null; render(); sfx.click(); },
  'enter-node': (el) => {
    const result = enterNode(state.run, el.dataset.id);
    state.overlay = null; state.pickUpgrade = false;
    render();
    if (result.ok) {
      sfx.click();
      if (result.node.type === 'boss') toast('Vesper, the Bell Below. Silence it, or be tolled for.', 3400);
      else if (result.node.type === 'elite') toast('An elite bars the way — relic if you win.', 2600);
    }
  },
  'play-card': (el) => tryPlayCard(Number(el.dataset.idx)),
  'target-enemy': (el) => tryTarget(Number(el.dataset.idx)),
  'potion': (el) => {
    const run = state.run;
    const slot = Number(el.dataset.idx);
    if (run.phase !== 'combat') { toast('Potions are for combat — save it for the creatures.'); return; }
    if (POTIONS[run.potions[slot]].target === 'enemy') {
      state.armedPotion = state.armedPotion === slot ? null : slot;
      state.selected = null;
      render(); sfx.select();
    } else {
      const result = usePotion(run, slot, null);
      if (result.ok) { sfx.potion(); afterAction(result); }
    }
  },
  'end-turn': () => { const r = endTurn(state.run); if (r.ok) { sfx.turn(); afterAction(r); } },
  'reward-card': (el) => { chooseReward(state.run, Number(el.dataset.idx)); render(); sfx.card(); toast('Charted into your deck.'); },
  'reward-skip': () => { chooseReward(state.run, null); render(); sfx.click(); },
  'shop-card': (el) => { if (buyShop(state.run, 'card', Number(el.dataset.idx)).ok) { render(); sfx.coin(); } },
  'shop-relic': () => { if (buyShop(state.run, 'relic').ok) { render(); sfx.coin(); } },
  'shop-potion': () => { if (buyShop(state.run, 'potion').ok) { render(); sfx.coin(); } },
  'shop-remove': () => { state.overlay = 'remove'; render(); sfx.click(); },
  'shop-remove-pick': (el) => {
    if (removeCardAtShop(state.run, Number(el.dataset.idx)).ok) {
      state.overlay = null; render(); sfx.coin(); toast('Burned. The smoke smells of salt.');
    }
  },
  'leave-room': () => { leaveRoom(state.run); state.pickUpgrade = false; render(); sfx.click(); },
  'rest-heal': () => { const r = restHeal(state.run); if (r.ok) { render(); sfx.heal(); toast(`Healed ${r.healed} HP.`); } },
  'rest-upgrade': () => { state.pickUpgrade = true; render(); sfx.click(); },
  'rest-back': () => { state.pickUpgrade = false; render(); sfx.click(); },
  'rest-upgrade-pick': (el) => {
    if (restUpgrade(state.run, Number(el.dataset.idx)).ok) {
      state.pickUpgrade = false; render(); sfx.bellCard(); toast('Re-inked. Stronger forever.');
    }
  },
  'event-choice': (el) => {
    const r = chooseEvent(state.run, Number(el.dataset.idx));
    if (r.ok) { render(); sfx.bellCard(); }
    else { toast('You cannot afford that.'); sfx.error(); }
  },
  'claim-treasure': () => {
    const relic = state.run.treasure?.relic;
    claimTreasure(state.run); render(); sfx.coin();
    if (relic) toast(`Claimed ${RELICS[relic].name}.`);
  },
  'restart-same': () => startRun(state.run.seed),
  'restart-new': () => startRun(randomSeedText()),
  'to-title': () => { state.screen = 'title'; state.run = null; state.overlay = null; render(); sfx.click(); },
};

app.addEventListener('click', (event) => {
  ensureAudio();
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el, event);
});

document.addEventListener('keydown', (event) => {
  ensureAudio();
  const run = state.run;
  if (event.target?.id === 'seed-input') {
    if (event.key === 'Enter') startRun(event.target.value);
    return;
  }
  if (event.key === 'Escape') {
    if (state.overlay) { state.overlay = null; render(); }
    else if (state.selected !== null || state.armedPotion !== null) {
      state.selected = null; state.armedPotion = null; render();
    }
    return;
  }
  const key = event.key.toLowerCase();
  if (key === 'n') { actions.mute(); return; }
  if (state.screen === 'title') {
    if (event.key === 'Enter') actions.start();
    return;
  }
  if (key === 'd') { state.overlay = state.overlay === 'deck' ? null : 'deck'; render(); return; }
  if (key === 'm') { state.overlay = state.overlay === 'map' ? null : 'map'; render(); return; }
  if (state.overlay) return;
  if ((run.phase === 'victory' || run.phase === 'defeat') && key === 'r') { actions['restart-new'](); return; }
  if (run.phase !== 'combat') return;
  if (/^[1-9]$/.test(event.key)) { tryPlayCard(Number(event.key) - 1); return; }
  if (key === 'e' || event.code === 'Space') {
    event.preventDefault();
    actions['end-turn']();
    return;
  }
  if (event.key === 'Enter' && state.selected !== null) {
    const idx = run.combat.enemies.findIndex((e) => e.hp > 0);
    if (idx >= 0) tryTarget(idx);
  }
});

// Exposed for the headless playtest; harmless in play.
window.__tideglass = { state, startRun };

render();
