// Tideglass — DOM rendering for every screen. Pure string building from the
// run state; main.js owns input via data-action delegation. Cards are real
// buttons (keyboard focusable), creatures are buttons when targetable, and
// the hand fans with CSS variables so hover can straighten a card.

import { RELICS, POTIONS, STATUS_INFO, cardView } from './data.js';
import { floorOf, reachableIds, currentNode, intentView, scoreRun, MAP_ROWS } from './engine.js';
import { creatureSvg, playerSvg, motifSvg, iconSvg, backdropSvg } from './art.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (v, max) => Math.max(0, Math.min(100, Math.round((v / Math.max(1, max)) * 100)));

export function cardHtml(inst, opts = {}) {
  const v = cardView(inst);
  const cls = ['card', `r-${v.rarity}`, `t-${v.type}`, opts.size || '',
    opts.selected ? 'selected' : '', opts.unaffordable ? 'unaffordable' : ''].join(' ');
  const attrs = [
    opts.action ? `data-action="${opts.action}"` : '',
    opts.idx !== undefined ? `data-idx="${opts.idx}"` : '',
    opts.style ? `style="${opts.style}"` : '',
    opts.disabled ? 'disabled' : '',
    `aria-label="${esc(v.name)}, cost ${v.cost}, ${v.type}. ${esc(v.lines.join(' '))}"`,
    opts.title ? `title="${esc(opts.title)}"` : '',
  ].join(' ');
  return `<button class="${cls}" ${attrs}>
    <span class="cost">${v.cost}</span>
    ${opts.count ? `<span class="countbadge">×${opts.count}</span>` : ''}
    <span class="cname">${esc(v.name)}</span>
    <span class="art">${motifSvg(v.motif)}</span>
    <span class="ctype">${v.type} · ${v.rarity}</span>
    <span class="ctext">${v.lines.map(esc).join('<br>')}</span>
    <span class="cflavor">${esc(v.flavor)}</span>
    ${opts.key ? `<span class="key">${opts.key}</span>` : ''}
  </button>`;
}

function statusChips(status) {
  const order = ['strength', 'soaked', 'weak', 'frail', 'bleed', 'thorns', 'regen', 'plating'];
  return order.filter((k) => status[k] > 0)
    .map((k) => `<span class="chip ${k}" title="${esc(STATUS_INFO[k].text)}">${STATUS_INFO[k].name} ${status[k]}</span>`).join('');
}

function hpBar(hp, max) {
  return `<span class="hpbar"><i style="width:${pct(hp, max)}%"></i></span>`;
}

export function topbarHtml(state) {
  const run = state.run;
  const floor = floorOf(run);
  const relics = run.relics.map((id) =>
    `<span class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${iconSvg(RELICS[id].icon)}</span>`).join('');
  const potions = run.potions.map((id, i) => id
    ? `<button class="potion ${state.armedPotion === i ? 'armed' : ''}" data-action="potion" data-idx="${i}"
        title="${esc(POTIONS[id].name)} — ${esc(POTIONS[id].text)} (click to use)">${iconSvg('flask')}</button>`
    : `<span class="potion empty" title="Empty potion slot">${iconSvg('flask')}</span>`).join('');
  return `<header class="topbar">
    <span class="brand">TIDEGLASS</span>
    <span class="stat hp">${iconSvg('heart')}${hpBar(run.hp, run.maxHp)}${run.hp}/${run.maxHp}</span>
    <span class="stat gold">${iconSvg('coin')}${run.gold}</span>
    <span class="stat floor">${iconSvg('map')}Floor ${Math.max(1, floor)} / ${MAP_ROWS}</span>
    <span class="relicrow">${relics}</span>
    <span class="spacer"></span>
    ${potions}
    <button class="barbtn" data-action="overlay-deck" title="View deck (D)">${iconSvg('deck')}Deck ${run.deck.length}</button>
    <button class="barbtn" data-action="overlay-map" title="View chart (M)">${iconSvg('map')}Chart</button>
    <button class="barbtn" data-action="overlay-help" title="How to play">${iconSvg('event')}Help</button>
    <button class="barbtn" data-action="mute" title="Toggle sound (N)">${iconSvg(state.muted ? 'mute' : 'sound')}</button>
    <span class="seedtag">seed ${esc(run.seed)}</span>
  </header>`;
}

// ---------------------------------------------------------------------------
export function titleHtml(state) {
  const showcase = [{ id: 'grandpeal', up: false }, { id: 'tsunami', up: true }, { id: 'cathedral', up: false }];
  return `<div class="screen">${backdropSvg(7, 'title')}
    <div class="title-wrap">
      <div>
        <h1 class="game-title">TIDE<span class="glass">GLASS</span></h1>
        <p class="tagline">Chart the drowned bell-tower. Ring the bell below — or be charted.</p>
        <p class="premise">You are a tide-chart cartographer descending a flooded archipelago of
          bell-towers, one room at a time. Build a deck of tides, bells, salt and glass,
          read each creature's intent, and spend your 3 Energy wisely: fifteen floors down,
          <b>Vesper, the Bell Below</b>, is waiting to toll for you.</p>
        <div class="howto"><h2>HOW TO PLAY</h2><ul>
          <li><b>Chart a course</b> on the branching map — battles, elites, rests, shops, events, treasure.</li>
          <li><b>Play cards</b> from your hand of 5 (click, or keys <b>1–5</b> then click a creature). Energy refills each turn.</li>
          <li><b>Read intents</b> above enemies: block the big hits, soak them before you strike.</li>
          <li><b>Grow the deck</b> after every fight; rest to heal or upgrade, shop to remove weak cards.</li>
          <li>Keys: <b>E</b> end turn · <b>D</b> deck · <b>M</b> chart · <b>N</b> sound · <b>Esc</b> close</li>
        </ul></div>
        <div class="title-actions">
          <button class="btn" data-action="start">Begin the Descent</button>
          <span class="seedbox"><label for="seed-input">SEED</label>
            <input id="seed-input" value="${esc(state.seedText)}" maxlength="32" autocomplete="off" spellcheck="false"></span>
          <button class="btn ghost" data-action="new-seed">New seed</button>
          <button class="barbtn" data-action="mute" title="Toggle sound (N)">${iconSvg(state.muted ? 'mute' : 'sound')}</button>
        </div>
      </div>
      <div class="title-cards" aria-hidden="true">
        ${showcase.map((inst) => cardHtml(inst, { size: 'big', disabled: true })).join('')}
      </div>
    </div>
  </div>`;
}

// ---------------------------------------------------------------------------
const NODE_LABEL = { battle: 'Battle', elite: 'Elite', rest: 'Rest', shop: 'Shop', event: 'Event', treasure: 'Treasure', boss: 'Vesper' };
const NODE_ICON = { battle: 'battle', elite: 'elite', rest: 'rest', shop: 'shop', event: 'event', treasure: 'treasure', boss: 'boss' };

export function mapBoardHtml(run, interactive) {
  const reachable = new Set(reachableIds(run));
  const visited = new Set(run.visited);
  const cur = currentNode(run);
  // The chart reads left to right: floor 1 at the harbour, Vesper at the
  // far right. Node.x (its column within the floor) becomes the height.
  const xOf = (node) => 4 + (node.row * 88.5) / (MAP_ROWS - 1);
  const yOf = (node) => 16 + node.x * 72;
  let edges = '';
  for (const node of run.map) {
    for (const targetId of node.edges) {
      const target = run.map.find((n) => n.id === targetId);
      const travelled = visited.has(node.id) && (visited.has(targetId) || cur?.id === targetId);
      const open = cur ? cur.id === node.id && reachable.has(targetId) : node.row === 0 && reachable.has(targetId);
      edges += `<line x1="${xOf(node) * 10}" y1="${yOf(node) * 6.4}" x2="${xOf(target) * 10}" y2="${yOf(target) * 6.4}"
        stroke="${travelled ? '#e8b64c' : open ? '#a8e6da' : '#33505e'}" stroke-width="${travelled || open ? 4 : 2.5}"
        stroke-dasharray="${travelled || open ? '' : '7 7'}" opacity="${travelled || open ? 0.95 : 0.75}"/>`;
    }
  }
  const nodes = run.map.map((node) => {
    const isReachable = interactive && reachable.has(node.id) && run.phase === 'map';
    const cls = ['node', node.type,
      visited.has(node.id) ? 'visited' : '',
      cur?.id === node.id ? 'current' : '',
      isReachable ? 'reachable' : ''].join(' ');
    return `<button class="${cls}" style="left:${xOf(node)}%;top:${yOf(node)}%"
      ${isReachable ? `data-action="enter-node" data-id="${node.id}"` : 'disabled'}
      title="Floor ${node.row + 1} · ${NODE_LABEL[node.type]}"
      aria-label="Floor ${node.row + 1}, ${NODE_LABEL[node.type]}${isReachable ? ', reachable' : ''}">
      ${iconSvg(NODE_ICON[node.type])}<span class="nlab">${NODE_LABEL[node.type]}</span></button>`;
  }).join('');
  return `<div class="map-board">
    <div class="map-title">The Drowned Chart<small>${run.phase === 'map'
      ? 'Choose your next room — the glowing rooms are within reach. Every path ends at Vesper, floor 15.'
      : 'Your course so far. Gold is the path you charted.'}</small></div>
    <svg class="edges" viewBox="0 0 1000 640" preserveAspectRatio="none" aria-hidden="true">${edges}</svg>
    ${nodes}</div>`;
}

export function mapHtml(state) {
  const run = state.run;
  const floor = floorOf(run);
  const legend = Object.keys(NODE_LABEL).map((t) =>
    `<div class="row">${iconSvg(NODE_ICON[t])}${NODE_LABEL[t]}${t === 'boss' ? ' — the Bell Below' : ''}</div>`).join('');
  return `<div class="screen">${backdropSvg(3)}${topbarHtml(state)}
    <div class="map-wrap">${mapBoardHtml(run, true)}
      <aside class="legend">
        <div class="panel"><h2>THE DESCENT</h2>
          <div class="row">${iconSvg('heart')}Health ${run.hp} / ${run.maxHp}</div>
          <div class="row">${iconSvg('coin')}${run.gold} gold</div>
          <div class="row">${iconSvg('deck')}${run.deck.length} cards · ${run.relics.length} relics</div>
          <div class="row">${iconSvg('battle')}${run.stats.kills} creatures dissolved</div>
          <div style="margin-top:10px;font-size:12.5px;color:#8fb8bc">Floor ${Math.max(1, floor)} of ${MAP_ROWS}</div>
          <div class="progress"><i style="width:${pct(Math.max(1, floor), MAP_ROWS)}%"></i></div>
        </div>
        <div class="panel"><h2>ROOMS</h2>${legend}</div>
      </aside>
    </div>
    <div class="hintbar">Click a glowing room to enter it · <b>D</b> deck · <b>M</b> chart · the run ends at <b>Vesper</b>, floor ${MAP_ROWS}</div>
  </div>`;
}

// ---------------------------------------------------------------------------
export function combatHtml(state) {
  const run = state.run;
  const c = run.combat;
  const selected = state.selected !== null ? c.hand[state.selected] : null;
  const selectedView = selected ? cardView(selected) : null;
  const targeting = (selectedView && selectedView.target === 'enemy') || state.armedPotion !== null;

  const enemies = c.enemies.map((enemy, i) => {
    const intent = intentView(run, enemy);
    const dead = enemy.hp <= 0;
    return `<button class="combatant enemy ${enemy.kind === 'boss' ? 'boss' : ''} ${dead ? 'dead' : ''} ${targeting && !dead ? 'targetable' : ''}"
        data-action="target-enemy" data-idx="${i}" data-enemy="${i}"
        aria-label="${esc(enemy.name)}, ${Math.max(0, enemy.hp)} of ${enemy.maxHp} health, intends ${esc(intent.detail)} ${esc(intent.label)}">
      <span class="intent ${intent.kind}" title="Intent: ${esc(intent.detail)}">${iconSvg(intent.kind === 'attack' ? 'attack' : intent.kind)}${esc(intent.label)}<small>${esc(intent.detail)}</small></span>
      <span class="bob" style="animation-delay:${i * 0.7}s">${creatureSvg(enemy.art)}</span>
      <span class="cname2">${esc(enemy.name)}${enemy.phase2 ? ' · cracked' : ''}</span>
      <span class="hpwrap">${enemy.block > 0 ? `<span class="blockbadge">${iconSvg('defend')}${enemy.block}</span>` : ''}
        ${hpBar(Math.max(0, enemy.hp), enemy.maxHp)}<span class="hpnum">${Math.max(0, enemy.hp)}/${enemy.maxHp}</span></span>
      <span class="chips">${statusChips(enemy.status)}</span>
    </button>`;
  }).join('');

  const hand = c.hand.map((inst, i) => {
    const v = cardView(inst);
    const mid = (c.hand.length - 1) / 2;
    const rot = (i - mid) * 4.5;
    const lift = Math.abs(i - mid) * 9;
    return cardHtml(inst, {
      action: 'play-card', idx: i, key: i + 1,
      selected: state.selected === i,
      unaffordable: v.cost > c.energy,
      style: `--rot:${rot}deg;--lift:${lift}px;z-index:${i + 1}`,
    });
  }).join('');

  const log = run.log.slice(-3).map((l) => `<div>${esc(l)}</div>`).join('');
  const powers = c.powers.map((p) => `<span class="powerchip">${esc(p.name)}</span>`).join('');

  return `<div class="screen">${backdropSvg(c.floor + 2)}${topbarHtml(state)}
    <div class="combat-log">${log}</div>
    <div class="turntag">Floor ${c.floor} · Turn ${c.turn}${c.kind === 'elite' ? ' · ELITE' : c.kind === 'boss' ? ' · VESPER' : ''}</div>
    <div class="arena">
      <div class="combatant player-side" data-player="1">
        <span class="bob">${playerSvg()}</span>
        <span class="cname2">The Cartographer</span>
        <span class="hpwrap">${c.block > 0 ? `<span class="blockbadge">${iconSvg('defend')}${c.block}</span>` : ''}
          ${hpBar(run.hp, run.maxHp)}<span class="hpnum">${run.hp}/${run.maxHp}</span></span>
        <span class="chips">${statusChips(c.status)}</span>
        <span class="powers">${powers}</span>
      </div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="handbar">
      ${targeting ? `<div class="target-hint">${state.armedPotion !== null
        ? `Choose a creature for ${esc(POTIONS[run.potions[state.armedPotion]].name)}`
        : `Choose a target for ${esc(selectedView.name)}`} — Esc to cancel</div>` : ''}
      <div class="energy-orb" title="Energy: spend it on cards, it refills each turn">
        <span class="enum">${c.energy}/${c.maxEnergy + c.energyPerTurn}</span><span class="elab">ENERGY</span></div>
      <div class="pile draw"><div class="stack">${iconSvg('deck')}</div>Draw ${c.draw.length}</div>
      <div class="hand">${hand || '<div class="hintbar" style="align-self:center">Your hand is empty — end the turn.</div>'}</div>
      <div class="pile discard"><div class="stack">${iconSvg('chart')}</div>Discard ${c.discard.length}</div>
      <div class="pile exhaust"><div class="stack">${iconSvg('storm')}</div>Exhaust ${c.exhaust.length}</div>
      <button class="btn endturn" data-action="end-turn">End Turn ⏎</button>
    </div>
    <div class="hintbar">Click a card (or <b>1–${Math.max(1, c.hand.length)}</b>) · targeted cards then click a creature · <b>E</b> end turn · <b>D</b> deck · <b>M</b> chart</div>
  </div>`;
}

// ---------------------------------------------------------------------------
export function rewardHtml(state) {
  const run = state.run;
  const r = run.reward;
  const loot = [
    `<span class="loot">${iconSvg('coin')}+${r.gold} gold</span>`,
    r.relic ? `<span class="loot">${iconSvg(RELICS[r.relic].icon)}Relic: ${esc(RELICS[r.relic].name)}</span>` : '',
    r.potion ? `<span class="loot">${iconSvg('flask')}${esc(POTIONS[r.potion].name)}${run.potions.includes(null) ? '' : ' (belt full — lost)'}</span>` : '',
  ].join('');
  return `<div class="screen">${backdropSvg(11)}${topbarHtml(state)}
    <div class="center-wrap"><div class="panel reward-panel">
      <h1>${r.kind === 'elite' ? 'Elite Silenced' : 'The Tide Recedes'}</h1>
      <p class="sub">Spoils of floor ${floorOf(run)} — choose a card to chart into your deck, or leave them all to the sea.</p>
      <div class="lootrow">${loot}</div>
      <div class="cardrow">${r.cards.map((inst, i) => cardHtml(inst, { size: 'big', action: 'reward-card', idx: i })).join('')}</div>
      <button class="btn ghost" data-action="reward-skip">Skip — keep the deck lean</button>
    </div></div>
  </div>`;
}

export function shopHtml(state) {
  const run = state.run;
  const s = run.shop;
  const price = (n) => `<span class="price">${iconSvg('coin')}${n}</span>`;
  const cards = s.cards.map((item, i) => `<div class="shop-item ${item.sold ? 'sold' : ''}">
      ${cardHtml(item.inst, { action: 'shop-card', idx: i, disabled: item.sold || run.gold < item.price })}
      ${item.sold ? '<span class="price">Sold</span>' : price(item.price)}</div>`).join('');
  const relic = s.relic ? `<div class="shop-item ${s.relic.sold ? 'sold' : ''}">
      <div class="relic-card"><span class="ricon">${iconSvg(RELICS[s.relic.id].icon)}</span>
        <h3>${esc(RELICS[s.relic.id].name)}</h3><p>${esc(RELICS[s.relic.id].text)}</p></div>
      ${s.relic.sold ? '<span class="price">Sold</span>' : `<button class="btn ghost" data-action="shop-relic" ${run.gold < s.relic.price ? 'disabled' : ''}>Buy ${price(s.relic.price)}</button>`}
    </div>` : '';
  const potionFull = !run.potions.includes(null);
  return `<div class="screen">${backdropSvg(5)}${topbarHtml(state)}
    <div class="center-wrap"><div class="panel reward-panel" style="max-width:1080px">
      <h1>The Salt Merchant</h1>
      <p class="sub">"Everything the tide took, I sell back. You have <b>${run.gold} gold</b>."</p>
      <div class="shop-grid">${cards}${relic}
        <div class="shop-item ${s.potion.sold ? 'sold' : ''}">
          <div class="relic-card"><span class="ricon">${iconSvg('flask')}</span>
            <h3>${esc(POTIONS[s.potion.id].name)}</h3><p>${esc(POTIONS[s.potion.id].text)}</p></div>
          ${s.potion.sold ? '<span class="price">Sold</span>'
            : `<button class="btn ghost" data-action="shop-potion" ${run.gold < s.potion.price || potionFull ? 'disabled' : ''}>${potionFull ? 'Belt full' : `Buy ${price(s.potion.price)}`}</button>`}
        </div>
      </div>
      <div class="end-actions">
        <button class="btn ghost" data-action="shop-remove" ${s.removed || run.gold < s.removePrice ? 'disabled' : ''}>
          ${s.removed ? 'Card burned' : `Burn a card from your deck — ${s.removePrice} gold`}</button>
        <button class="btn" data-action="leave-room">Leave the shop</button>
      </div>
    </div></div>
  </div>`;
}

export function restHtml(state) {
  const run = state.run;
  const healAmt = Math.min(Math.round(run.maxHp * 0.3), run.maxHp - run.hp);
  let body;
  if (state.pickUpgrade) {
    body = `<p class="sub">Choose a card to re-ink by lantern light. It becomes its stronger + version, forever.</p>
      <div class="deck-grid" style="max-height:430px">${run.deck.map((inst, i) =>
        `<span class="cardwrap">${cardHtml(inst, { size: 'mini', action: 'rest-upgrade-pick', idx: i, disabled: inst.up })}</span>`).join('')}</div>
      <div class="end-actions"><button class="btn ghost" data-action="rest-back">Back</button></div>`;
  } else if (run.restDone) {
    body = `<p class="sub">The lantern burns low. The chart waits below.</p>
      <div class="end-actions"><button class="btn" data-action="leave-room">Descend further</button></div>`;
  } else {
    body = `<div class="choice-col" style="max-width:560px;margin-left:auto;margin-right:auto">
      <button class="choice" data-action="rest-heal"><span class="clab">Rest by the dry lantern</span>
        <span class="chint">Heal ${healAmt} HP</span></button>
      <button class="choice" data-action="rest-upgrade"><span class="clab">Re-ink a card</span>
        <span class="chint">Upgrade one card</span></button>
    </div>
    <div class="end-actions"><button class="btn ghost" data-action="leave-room">Leave without resting</button></div>`;
  }
  return `<div class="screen">${backdropSvg(9)}${topbarHtml(state)}
    <div class="center-wrap"><div class="panel reward-panel" style="max-width:980px">
      <h1>A Dry Lantern Room</h1>
      <p class="sub">Floor ${floorOf(run)} · somehow, this room has never flooded. Health ${run.hp}/${run.maxHp}.</p>
      ${body}
    </div></div>
  </div>`;
}

export function eventHtml(state) {
  const run = state.run;
  const ev = run.event;
  const body = run.eventResult
    ? `<p class="event-text">${esc(run.eventResult.text)}</p>
       ${run.eventResult.notes.length ? `<div class="lootrow">${run.eventResult.notes.map((n) => `<span class="loot">${iconSvg('compass')}${esc(n)}</span>`).join('')}</div>` : ''}
       <div class="end-actions"><button class="btn" data-action="leave-room">Chart onward</button></div>`
    : `<div class="choice-col">${ev.choices.map((choice, i) => {
        const cantAfford = choice.eff.gold && choice.eff.gold < 0 && run.gold < -choice.eff.gold;
        return `<button class="choice" data-action="event-choice" data-idx="${i}" ${cantAfford ? 'disabled' : ''}>
          <span class="clab">${esc(choice.label)}</span><span class="chint">${esc(choice.hint)}${cantAfford ? ' — not enough gold' : ''}</span></button>`;
      }).join('')}</div>`;
  return `<div class="screen">${backdropSvg(13)}${topbarHtml(state)}
    <div class="center-wrap"><div class="panel reward-panel" style="max-width:780px;text-align:left">
      <h1 style="text-align:center">${esc(ev.title)}</h1>
      <p class="event-text" style="margin-top:12px">${esc(ev.text)}</p>
      ${body}
    </div></div>
  </div>`;
}

export function treasureHtml(state) {
  const run = state.run;
  const t = run.treasure;
  return `<div class="screen">${backdropSvg(15)}${topbarHtml(state)}
    <div class="center-wrap"><div class="panel reward-panel" style="max-width:640px">
      <h1>A Drowned Chest</h1>
      <p class="sub">Floor ${floorOf(run)} · the lock rusted open a century ago. Inside, wrapped in oilskin:</p>
      <div class="cardrow">${t.relic ? `<div class="relic-card" style="min-height:230px">
          <span class="ricon">${iconSvg(RELICS[t.relic].icon)}</span>
          <h3>${esc(RELICS[t.relic].name)}</h3><p>${esc(RELICS[t.relic].text)}</p>
          ${t.gold ? `<p style="color:var(--brass);font-weight:800">+${t.gold} gold (Drowned Key)</p>` : ''}
        </div>` : '<p class="event-text">Only salt water, and a smell of old storms.</p>'}</div>
      <button class="btn" data-action="claim-treasure">Take it and chart onward</button>
    </div></div>
  </div>`;
}

export function endHtml(state) {
  const run = state.run;
  const score = scoreRun(run);
  const won = score.won;
  const rows = score.parts.map(([label, v]) => `<tr><td>${esc(label)}</td><td>${v}</td></tr>`).join('');
  return `<div class="screen">${backdropSvg(won ? 21 : 4, won ? 'title' : 'combat')}${topbarHtml(state)}
    <div class="center-wrap"><div class="panel reward-panel" style="max-width:720px">
      <h1>${won ? 'The Bell Falls Silent' : 'The Tide Closes Over'}</h1>
      <p class="sub">${won
        ? 'Vesper tolls no more. You chart the way back up, and for once the sea follows your map.'
        : `Your chart ends on floor ${Math.max(1, floorOf(run))} of ${MAP_ROWS}. The tower keeps the rest of the page.`}</p>
      <div class="grade" title="Run grade">${score.grade}</div>
      <table class="score-table">${rows}
        <tr class="total"><td>Score · seed ${esc(run.seed)}</td><td>${score.total}</td></tr></table>
      <p class="sub">${run.stats.cardsPlayed} cards played · ${run.deck.length} cards in deck · ${run.stats.turns} turns</p>
      <div class="end-actions">
        <button class="btn" data-action="restart-same">Descend again (same seed)</button>
        <button class="btn ghost" data-action="restart-new">New descent (R)</button>
        <button class="btn ghost" data-action="to-title">Title screen</button>
      </div>
    </div></div>
  </div>`;
}

// ---------------------------------------------------------------------------
export function overlayHtml(state) {
  const run = state.run;
  if (!state.overlay) return '';
  if (state.overlay === 'help') {
    const glossary = Object.values(STATUS_INFO).map((s) => `<div><b>${s.name}</b> — ${esc(s.text)}</div>`).join('');
    return `<div class="overlay"><div class="panel">
      <div class="overlay-head"><h2>How to Play Tideglass</h2>
        <button class="barbtn" data-action="close-overlay">Close · Esc</button></div>
      <div style="overflow-y:auto;line-height:1.6;font-size:15px">
        <p>Descend <b>15 floors</b> of the drowned bell-tower. On the chart, pick a glowing room;
          every path branches and every path ends at <b>Vesper, the Bell Below</b>.
          Die, and the run ends; silence Vesper, and you win.</p>
        <p><b>Combat:</b> each turn you draw 5 cards and gain 3 Energy. Click a card (or press
          1–5); attacks then ask for a creature to click. The badge above each creature is its
          <b>intent</b> — exactly what it will do when you end your turn. Block absorbs damage
          and fades at the start of your next turn. Potions on the top bar are free to use.</p>
        <p><b>Building:</b> after each fight choose 1 of 3 cards (or skip — a lean deck draws its
          best cards more often). Elites and treasure grant relics. Rests heal 30% or upgrade a
          card to its + version. Shops sell cards, relics and potions, and burn a card out of
          your deck for gold. Events are gambles with honest labels.</p>
        <h2 style="font-size:19px;color:var(--mint);margin:14px 0 8px">STATUSES</h2>
        <div class="glossary">${glossary}</div>
        <p style="margin-top:14px"><b>Keys:</b> 1–9 select card · Enter strike first creature ·
          E / Space end turn · D deck · M chart · N sound · Esc close/cancel · R new run on end screens.</p>
      </div></div></div>`;
  }
  if (!run) return '';
  if (state.overlay === 'map') {
    return `<div class="overlay"><div class="panel" style="height:92%">
      <div class="overlay-head"><h2>The Drowned Chart</h2>
        <button class="barbtn" data-action="close-overlay">Close · Esc</button></div>
      <div style="flex:1;display:flex;min-height:0">${mapBoardHtml(run, run.phase === 'map')}</div>
    </div></div>`;
  }
  if (state.overlay === 'deck' || state.overlay === 'remove') {
    const removing = state.overlay === 'remove';
    let cards;
    if (removing) {
      cards = run.deck.map((inst, i) =>
        `<span class="cardwrap">${cardHtml(inst, { size: 'mini', action: 'shop-remove-pick', idx: i, title: 'Burn this card' })}</span>`).join('');
    } else {
      const groups = new Map();
      for (const inst of run.deck) {
        const key = `${inst.id}|${inst.up ? 1 : 0}`;
        groups.set(key, { inst, count: (groups.get(key)?.count || 0) + 1 });
      }
      const sorted = [...groups.values()].sort((a, b) => {
        const va = cardView(a.inst), vb = cardView(b.inst);
        const rank = { attack: 0, skill: 1, power: 2 };
        return rank[va.type] - rank[vb.type] || va.cost - vb.cost || va.name.localeCompare(vb.name);
      });
      cards = sorted.map(({ inst, count }) =>
        `<span class="cardwrap">${cardHtml(inst, { size: 'mini', count: count > 1 ? count : 0, disabled: true })}</span>`).join('');
    }
    const attacks = run.deck.filter((c) => cardView(c).type === 'attack').length;
    const skills = run.deck.filter((c) => cardView(c).type === 'skill').length;
    const powers = run.deck.length - attacks - skills;
    return `<div class="overlay"><div class="panel" style="height:92%">
      <div class="overlay-head"><h2>${removing ? 'Burn a Card' : `Your Deck · ${run.deck.length} cards`}</h2>
        <button class="barbtn" data-action="close-overlay">Close · Esc</button></div>
      ${removing ? '<p class="sub" style="color:var(--mint);margin:0 0 8px">The merchant will burn the card you pick, permanently.</p>'
        : `<p class="sub" style="color:var(--mint);margin:0 0 8px">${attacks} attacks · ${skills} skills · ${powers} powers · ${run.deck.filter((c) => c.up).length} upgraded</p>`}
      <div class="deck-grid">${cards}</div>
    </div></div>`;
  }
  return '';
}

export function renderApp(state) {
  if (state.screen === 'title') return titleHtml(state) + overlayHtml(state);
  const run = state.run;
  const screens = {
    map: mapHtml, combat: combatHtml, reward: rewardHtml, shop: shopHtml,
    rest: restHtml, event: eventHtml, treasure: treasureHtml,
    victory: endHtml, defeat: endHtml,
  };
  return (screens[run.phase] || mapHtml)(state) + overlayHtml(state);
}
