// Tideglass — every picture in the game is drawn here as inline SVG:
// eleven creatures, the cartographer, card motifs, intent icons and the
// drowned-tower backdrop. No image files, no fonts, no network.

const S = 'stroke="#0b1c26" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const eye = (x, y, r = 4, c = '#ffe9a8') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r / 2.2}" fill="#0b1c26"/>`;

const CREATURES = {
  crab: `
    <g ${S}>
      <path d="M40 150 L14 168 M52 162 L30 184 M148 150 L176 168 M138 162 L160 184" fill="none" stroke-width="7"/>
      <circle cx="34" cy="96" r="26" fill="#c96f4a"/><circle cx="166" cy="96" r="26" fill="#c96f4a"/>
      <path d="M20 84 Q34 70 48 84 M152 84 Q166 70 180 84" fill="#e08a5f"/>
      <ellipse cx="100" cy="126" rx="58" ry="40" fill="#d97e52"/>
      <path d="M52 112 Q100 88 148 112 Q100 128 52 112Z" fill="#eda06f"/>
      <path d="M70 104 l10 14 M100 98 v18 M130 104 l-10 14" fill="none" stroke="#a34d2c"/>
      <path d="M84 92 L78 66 M116 92 L122 66" fill="none" stroke-width="6"/>
    </g>${eye(78, 62, 7)}${eye(122, 62, 7)}
    <path d="M86 140 Q100 148 114 140" fill="none" stroke="#0b1c26" stroke-width="3" stroke-linecap="round"/>`,
  jelly: `
    <g ${S}>
      <path d="M58 108 Q50 150 62 182 M84 116 Q78 154 88 188 M112 116 Q118 154 108 188 M138 108 Q146 150 134 182" fill="none" stroke="#7fd4c9" stroke-width="8"/>
      <path d="M100 22 Q158 22 160 92 Q160 118 128 112 Q100 126 72 112 Q40 118 40 92 Q42 22 100 22Z" fill="#5fb8ad" fill-opacity=".92"/>
      <path d="M100 40 Q132 40 134 86 Q134 100 116 96 Q100 104 84 96 Q66 100 66 86 Q68 40 100 40Z" fill="#a8e6da" fill-opacity=".8"/>
      <path d="M84 52 h32 l6 22 h-44Z" fill="#e8b64c"/>
      <circle cx="100" cy="84" r="7" fill="#b97f26"/>
    </g>${eye(82, 66, 5)}${eye(118, 66, 5)}`,
  hound: `
    <g ${S}>
      <path d="M150 96 Q186 78 182 44 Q196 84 164 112Z" fill="#3f7d4e"/>
      <ellipse cx="98" cy="118" rx="56" ry="34" fill="#4c8a58"/>
      <path d="M58 140 v34 M84 148 v30 M122 148 v30 M146 138 v36" fill="none" stroke="#35663f" stroke-width="11"/>
      <circle cx="46" cy="92" r="30" fill="#579a64"/>
      <path d="M30 104 Q6 112 12 128 Q30 136 48 122Z" fill="#6fae7a"/>
      <path d="M52 66 Q44 34 62 22 Q70 48 64 70Z M76 70 Q80 40 98 34 Q94 62 86 76Z" fill="#2f6b3c"/>
      <path d="M70 92 Q96 76 128 90 Q104 104 76 104Z" fill="#7fbc8a"/>
    </g>${eye(42, 88, 6, '#ffb3a0')}
    <path d="M18 124 l6 8 M30 128 l5 8" stroke="#eaf6ec" stroke-width="3" stroke-linecap="round"/>`,
  eel: `
    <g ${S}>
      <path d="M28 168 Q70 110 44 84 Q24 60 58 44 Q96 26 128 52 Q158 76 146 108" fill="none" stroke="#8fd8e8" stroke-width="30"/>
      <path d="M28 168 Q70 110 44 84 Q24 60 58 44 Q96 26 128 52 Q158 76 146 108" fill="none" stroke="#c9f2fa" stroke-width="12" stroke-dasharray="4 14"/>
      <path d="M146 108 l30 18 -34 8Z" fill="#5fb8cc"/>
      <ellipse cx="150" cy="104" rx="26" ry="20" fill="#a5e3f0" transform="rotate(24 150 104)"/>
      <path d="M58 40 l-8 -24 20 14 M96 30 l2 -26 16 20" fill="#dff7fc"/>
    </g>${eye(158, 96, 6)}
    <path d="M164 116 l6 8 M154 120 l4 8" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>`,
  wraith: `
    <g ${S}>
      <path d="M100 16 Q146 20 150 84 L162 184 L132 164 L112 188 L92 162 L70 186 L52 160 L38 182 L50 84 Q54 20 100 16Z" fill="#dfe9e4"/>
      <path d="M100 16 Q146 20 150 84 L156 150 Q128 120 100 150 Q72 120 44 150 L50 84 Q54 20 100 16Z" fill="#b9cdc4"/>
      <ellipse cx="100" cy="74" rx="30" ry="36" fill="#20343c"/>
      <path d="M52 108 Q20 124 16 152 M148 108 Q180 124 184 152" fill="none" stroke="#cfe0d8" stroke-width="13"/>
      <path d="M74 140 h52 l-8 26 h-36Z" fill="#e8b64c"/>
    </g>
    <circle cx="88" cy="70" r="6" fill="#9fe8ff"/><circle cx="112" cy="70" r="6" fill="#9fe8ff"/>
    <ellipse cx="100" cy="94" rx="7" ry="11" fill="#9fe8ff" fill-opacity=".75"/>`,
  brute: `
    <g ${S}>
      <path d="M44 96 Q14 110 18 150 L44 158Z M156 96 Q186 110 182 150 L156 158Z" fill="#6b7a72"/>
      <path d="M100 30 Q152 34 158 96 L150 178 L50 178 L42 96 Q48 34 100 30Z" fill="#7d8f83"/>
      <path d="M58 70 Q100 50 142 70 L138 112 Q100 96 62 112Z" fill="#93a89a"/>
      <circle cx="66" cy="132" r="13" fill="#d8cfb8"/><circle cx="132" cy="140" r="16" fill="#d8cfb8"/>
      <circle cx="100" cy="158" r="11" fill="#c9bda0"/><circle cx="84" cy="52" r="9" fill="#e6dcc4"/>
      <circle cx="66" cy="132" r="5" fill="#8a7c5c"/><circle cx="132" cy="140" r="6" fill="#8a7c5c"/>
    </g>${eye(84, 88, 6, '#ffb3a0')}${eye(116, 88, 6, '#ffb3a0')}
    <path d="M78 116 h44 M86 116 v10 M100 116 v10 M114 116 v10" stroke="#0b1c26" stroke-width="3"/>`,
  acolyte: `
    <g ${S}>
      <path d="M100 44 L146 186 L54 186Z" fill="#31586b"/>
      <path d="M100 44 L128 186 L72 186Z" fill="#3f6d84"/>
      <path d="M62 120 Q30 136 34 164 M138 118 L166 84" fill="none" stroke="#31586b" stroke-width="14"/>
      <path d="M166 84 V30" stroke="#8a6a34" stroke-width="6"/>
      <path d="M150 30 h32 l6 24 h-44Z" fill="#e8b64c"/><circle cx="166" cy="62" r="6" fill="#b97f26"/>
      <circle cx="100" cy="58" r="27" fill="#274b5c"/>
      <ellipse cx="100" cy="62" rx="17" ry="21" fill="#e8dcc0"/>
      <path d="M78 150 h44" stroke="#e8b64c" stroke-width="5"/>
    </g>
    <circle cx="93" cy="58" r="3.5" fill="#0b1c26"/><circle cx="107" cy="58" r="3.5" fill="#0b1c26"/>
    <path d="M92 76 Q100 82 108 76" fill="none" stroke="#0b1c26" stroke-width="2.5"/>`,
  fish: `
    <g ${S}>
      <path d="M22 108 Q58 58 122 62 Q176 68 184 104 Q176 144 118 150 Q54 154 22 108Z" fill="#4a6d8c"/>
      <path d="M22 108 Q58 82 120 84 Q170 88 184 104 Q150 124 96 122 Q48 120 22 108Z" fill="#6488a8"/>
      <path d="M30 104 L4 78 L10 132Z" fill="#38576f"/>
      <path d="M96 62 Q104 30 140 26" fill="none" stroke="#38576f" stroke-width="6"/>
      <path d="M84 148 l14 26 16 -24Z" fill="#38576f"/>
    </g>
    <circle cx="142" cy="24" r="13" fill="#ffe9a8"/><circle cx="142" cy="24" r="22" fill="#ffe9a8" fill-opacity=".25"/>
    ${eye(148, 92, 7)}
    <path d="M150 122 l7 12 M166 118 l6 12 M134 124 l6 11" stroke="#eaf6ec" stroke-width="4" stroke-linecap="round"/>`,
  golem: `
    <g ${S}>
      <path d="M34 84 L14 168 L46 176 L56 104Z M166 84 L186 168 L154 176 L144 104Z" fill="#5d6e66"/>
      <path d="M62 44 h76 l10 138 h-96Z" fill="#71847a"/>
      <path d="M54 44 Q100 8 146 44Z" fill="#87998d"/>
      <path d="M76 44 v-22 h14 v22 M110 44 v-22 h14 v22" fill="#5d6e66"/>
      <path d="M78 96 h44 l8 34 h-60Z" fill="#e8b64c"/><circle cx="100" cy="138" r="8" fill="#b97f26"/>
      <path d="M62 160 h76 M66 70 h68" stroke="#43544c" stroke-width="5"/>
      <circle cx="66" cy="150" r="8" fill="#d8cfb8"/><circle cx="136" cy="156" r="10" fill="#d8cfb8"/>
    </g>${eye(84, 62, 6, '#9fe8ff')}${eye(116, 62, 6, '#9fe8ff')}`,
  widow: `
    <g ${S}>
      <path d="M56 128 Q18 118 10 84 M60 150 Q24 152 12 128 M144 128 Q182 118 190 84 M140 150 Q176 152 188 128" fill="none" stroke="#2c2438" stroke-width="8"/>
      <path d="M100 66 L152 188 L48 188Z" fill="#3d3154"/>
      <path d="M100 66 L126 188 L74 188Z" fill="#52436e"/>
      <circle cx="100" cy="52" r="24" fill="#e8dcc8"/>
      <path d="M72 40 Q100 6 128 40 L122 66 Q100 52 78 66Z" fill="#241c33" fill-opacity=".9"/>
      <path d="M82 16 h36 l8 20 h-52Z" fill="#e8b64c"/><circle cx="100" cy="42" r="5" fill="#b97f26"/>
      <path d="M76 108 Q48 122 44 146 M124 108 Q152 122 156 146" fill="none" stroke="#e8dcc8" stroke-width="10"/>
    </g>
    <circle cx="91" cy="52" r="3.5" fill="#241c33"/><circle cx="109" cy="52" r="3.5" fill="#241c33"/>
    <path d="M90 66 Q100 60 110 66" fill="none" stroke="#8c2f4a" stroke-width="3"/>`,
  boss: `
    <g ${S}>
      <path d="M40 120 Q8 138 14 176 M160 120 Q192 138 186 176 M52 152 Q26 172 34 194 M148 152 Q174 172 166 194" fill="none" stroke="#31586b" stroke-width="13"/>
      <path d="M100 8 Q152 12 158 76 L170 142 Q100 162 30 142 L42 76 Q48 12 100 8Z" fill="#c9973f"/>
      <path d="M100 8 Q140 12 146 70 L154 130 Q100 146 46 130 L54 70 Q60 12 100 8Z" fill="#e8b64c"/>
      <path d="M30 142 Q100 162 170 142 L176 160 Q100 184 24 160Z" fill="#a87a2e"/>
      <path d="M100 8 v-4 M76 16 l-10 -12 M124 16 l10 -12" stroke="#e8b64c" stroke-width="7"/>
      <path d="M118 34 L104 66 L122 82 L106 118" fill="none" stroke="#6e4f16" stroke-width="4"/>
      <ellipse cx="100" cy="104" rx="34" ry="26" fill="#20343c"/>
      <path d="M60 52 Q100 36 140 52" fill="none" stroke="#a87a2e" stroke-width="6"/>
    </g>
    <circle cx="100" cy="102" r="15" fill="#ffe9a8"/><circle cx="100" cy="102" r="7" fill="#0b1c26"/>
    <path d="M74 124 l8 12 M94 130 l6 12 M114 128 l6 11" stroke="#eaf6ec" stroke-width="4" stroke-linecap="round"/>`,
};

export function creatureSvg(art, cls = '') {
  return `<svg class="creature ${cls}" viewBox="0 0 200 200" role="img" aria-hidden="true">${CREATURES[art] || CREATURES.crab}</svg>`;
}

// The cartographer: oilskin cloak, wide hat, lantern, chart scroll.
export function playerSvg(cls = '') {
  return `<svg class="creature ${cls}" viewBox="0 0 200 200" role="img" aria-hidden="true">
    <g ${S}>
      <path d="M100 52 L138 186 L62 186Z" fill="#1f6f6b"/>
      <path d="M100 52 L120 186 L80 186Z" fill="#2a8a84"/>
      <path d="M72 108 Q44 122 40 148 M128 104 L156 128" fill="none" stroke="#1f6f6b" stroke-width="15"/>
      <rect x="146" y="124" width="26" height="34" rx="5" fill="#8a6a34"/>
      <path d="M152 124 q7 -12 14 0" fill="none" stroke="#5c4622" stroke-width="4"/>
      <rect x="152" y="132" width="14" height="18" fill="#ffe9a8"/>
      <circle cx="100" cy="44" r="22" fill="#e8c39a"/>
      <ellipse cx="100" cy="30" rx="42" ry="10" fill="#b97f26"/>
      <path d="M78 30 Q82 6 100 6 Q118 6 122 30Z" fill="#d99a35"/>
      <rect x="52" y="128" width="34" height="12" rx="6" fill="#e8dcc0" transform="rotate(-18 69 134)"/>
      <path d="M78 150 h44" stroke="#e8b64c" stroke-width="6"/>
      <path d="M84 186 l-4 10 M116 186 l4 10" stroke="#20343c" stroke-width="9"/>
    </g>
    <circle cx="159" cy="141" r="24" fill="#ffe9a8" fill-opacity=".28"/>
    <circle cx="92" cy="44" r="3" fill="#0b1c26"/><circle cx="108" cy="44" r="3" fill="#0b1c26"/>
    <path d="M92 56 Q100 61 108 56" fill="none" stroke="#0b1c26" stroke-width="2.5"/>
  </svg>`;
}

// Card art motifs, drawn in a 120x76 window.
const MOTIFS = {
  wave: '<path d="M4 52 Q24 26 44 48 Q62 68 82 44 Q100 24 116 44 L116 72 L4 72Z" fill="#2a8a9e"/><path d="M4 40 Q26 18 46 36 Q66 54 86 32 Q102 16 116 32" fill="none" stroke="#a8e6da" stroke-width="6" stroke-linecap="round"/><circle cx="96" cy="16" r="8" fill="#ffe9a8"/>',
  bell: '<path d="M60 8 Q86 12 88 40 L94 56 H26 L32 40 Q34 12 60 8Z" fill="#e8b64c" stroke="#0b1c26" stroke-width="3"/><circle cx="60" cy="64" r="7" fill="#b97f26"/><path d="M18 30 Q8 44 16 58 M102 30 Q112 44 104 58" fill="none" stroke="#a8e6da" stroke-width="4" stroke-linecap="round"/>',
  salt: '<path d="M60 6 L84 34 L70 68 H50 L36 34Z" fill="#eef3ec" stroke="#0b1c26" stroke-width="3"/><path d="M60 6 L60 68 M36 34 H84 M60 34 L50 68 M60 34 L70 68" stroke="#b9cdc4" stroke-width="3"/><path d="M22 58 l10 -18 10 18Z M82 62 l9 -15 9 15Z" fill="#dfe9e4"/>',
  glass: '<path d="M34 68 L52 10 L66 44 L88 16 L82 68Z" fill="#a5e3f0" stroke="#0b1c26" stroke-width="3"/><path d="M52 10 L58 68 M88 16 L70 68" stroke="#e6fbff" stroke-width="3"/><circle cx="30" cy="24" r="4" fill="#dff7fc"/><circle cx="98" cy="44" r="3" fill="#dff7fc"/>',
  anchor: '<circle cx="60" cy="14" r="8" fill="none" stroke="#d8cfb8" stroke-width="6"/><path d="M60 22 V64 M34 38 H86 M26 50 Q30 72 60 72 Q90 72 94 50" fill="none" stroke="#d8cfb8" stroke-width="7" stroke-linecap="round"/><path d="M26 50 l-4 -12 M26 50 l12 -4 M94 50 l4 -12 M94 50 l-12 -4" stroke="#d8cfb8" stroke-width="6" stroke-linecap="round"/>',
  moon: '<path d="M78 8 Q44 20 44 42 Q44 64 78 72 Q52 74 36 56 Q20 38 34 20 Q50 4 78 8Z" fill="#ffe9a8"/><circle cx="94" cy="20" r="3" fill="#fff"/><circle cx="104" cy="42" r="2.4" fill="#fff"/><circle cx="88" cy="60" r="2" fill="#fff"/><path d="M8 68 Q30 56 52 66 Q78 78 112 64" fill="none" stroke="#2a8a9e" stroke-width="6" stroke-linecap="round"/>',
  kelp: '<path d="M34 72 Q26 44 38 22 Q46 8 38 2 M62 72 Q56 40 68 18 M90 72 Q84 48 94 28" fill="none" stroke="#4c8a58" stroke-width="9" stroke-linecap="round"/><path d="M34 72 Q26 44 38 22 M62 72 Q56 40 68 18" fill="none" stroke="#7fbc8a" stroke-width="3"/><circle cx="22" cy="30" r="4" fill="#a8e6da"/><circle cx="104" cy="16" r="3" fill="#a8e6da"/>',
  lantern: '<rect x="44" y="20" width="32" height="42" rx="6" fill="#8a6a34" stroke="#0b1c26" stroke-width="3"/><rect x="51" y="28" width="18" height="26" fill="#ffe9a8"/><path d="M50 20 q10 -14 20 0" fill="none" stroke="#5c4622" stroke-width="4"/><circle cx="60" cy="41" r="26" fill="#ffe9a8" fill-opacity=".25"/><path d="M14 68 h92" stroke="#31586b" stroke-width="5" stroke-linecap="round"/>',
  chart: '<rect x="18" y="10" width="84" height="56" rx="4" fill="#e8dcc0" stroke="#0b1c26" stroke-width="3"/><path d="M28 52 Q46 30 62 42 Q80 54 94 26" fill="none" stroke="#8c2f4a" stroke-width="3" stroke-dasharray="6 5"/><circle cx="28" cy="52" r="4" fill="#31586b"/><path d="M88 20 l12 12 M100 20 L88 32" stroke="#8c2f4a" stroke-width="4" stroke-linecap="round"/><path d="M28 22 q8 -6 16 0 M28 32 q8 -6 16 0" fill="none" stroke="#2a8a9e" stroke-width="3"/>',
  storm: '<path d="M60 38 m-30 0 a30 24 0 1 1 30 24 a20 15 0 1 0 -20 -15 a11 8 0 1 1 11 8" fill="none" stroke="#a8e6da" stroke-width="7" stroke-linecap="round"/><path d="M66 8 L52 34 h12 L54 58 L80 28 H66Z" fill="#ffe9a8" stroke="#0b1c26" stroke-width="2.5"/>',
  pearl: '<path d="M18 52 Q22 22 60 18 Q98 22 102 52 Q80 66 60 66 Q40 66 18 52Z" fill="#7a5a8c" stroke="#0b1c26" stroke-width="3"/><path d="M30 48 Q60 34 90 48" fill="none" stroke="#a88ab8" stroke-width="5"/><circle cx="60" cy="44" r="15" fill="#f4ead8"/><circle cx="54" cy="38" r="5" fill="#ffffff"/>',
  tower: '<path d="M46 72 V30 h28 v42Z" fill="#31586b" stroke="#0b1c26" stroke-width="3"/><path d="M40 30 Q60 8 80 30Z" fill="#e8b64c"/><rect x="54" y="40" width="12" height="16" fill="#ffe9a8"/><path d="M8 68 Q30 56 52 66 Q78 78 112 64" fill="none" stroke="#2a8a9e" stroke-width="7" stroke-linecap="round"/><circle cx="96" cy="16" r="7" fill="#ffe9a8"/>',
};

export function motifSvg(motif) {
  return `<svg class="motif" viewBox="0 0 120 76" aria-hidden="true">${MOTIFS[motif] || MOTIFS.wave}</svg>`;
}

// Small UI icons (24x24, currentColor).
const ICONS = {
  attack: '<path d="M5 19 L17 7 M14 4 l6 6 -3 1 -4 -4Z M4 14 l6 6 -2 2 -6 -6Z" fill="currentColor"/>',
  defend: '<path d="M12 3 L20 6 V12 Q20 18 12 21 Q4 18 4 12 V6Z" fill="currentColor"/>',
  buff: '<path d="M12 3 L19 13 H14 V21 H10 V13 H5Z" fill="currentColor"/>',
  debuff: '<path d="M12 21 L5 11 H10 V3 H14 V11 H19Z" fill="currentColor"/>',
  heart: '<path d="M12 20 Q3 14 3 8.5 Q3 4 7.5 4 Q10.5 4 12 7 Q13.5 4 16.5 4 Q21 4 21 8.5 Q21 14 12 20Z" fill="currentColor"/>',
  coin: '<circle cx="12" cy="12" r="9" fill="currentColor"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#0b1c26" stroke-width="2"/>',
  drop: '<path d="M12 3 Q19 12 19 16 a7 7 0 1 1 -14 0 Q5 12 12 3Z" fill="currentColor"/>',
  flask: '<path d="M10 3 h4 v5 l5 9 a3 3 0 0 1 -3 4 H8 a3 3 0 0 1 -3 -4 l5 -9Z" fill="currentColor"/>',
  deck: '<rect x="5" y="4" width="13" height="17" rx="2" fill="currentColor"/><rect x="8" y="2" width="13" height="17" rx="2" fill="currentColor" opacity=".55"/>',
  map: '<path d="M4 5 L9 3 L15 5 L20 3 V19 L15 21 L9 19 L4 21Z" fill="currentColor"/>',
  battle: '<path d="M5 19 L16.5 7.5 M19 19 L7.5 7.5" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><path d="M14 3.5 L20.5 10 L17 11 L13 7Z M10 3.5 L3.5 10 L7 11 L11 7Z" fill="currentColor"/>',
  elite: '<path d="M12 2 L15 9 L22 9.5 L16.5 14 L18 21 L12 17 L6 21 L7.5 14 L2 9.5 L9 9Z" fill="currentColor"/>',
  rest: '<path d="M12 2.5 Q13 7 16 9.5 Q19 12 18.5 15.5 a6.5 6.5 0 1 1 -13 0 Q5.5 12 8 9.5 Q10.5 7 12 2.5Z" fill="currentColor"/><path d="M5 21.5 h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  shop: '<path d="M4 8 L6 3 h12 l2 5 a3.5 3.5 0 0 1 -7 1 a3.5 3.5 0 0 1 -7 -1Z M6 13 v8 h12 v-8 h-3 v5 h-6 v-5Z" fill="currentColor"/>',
  event: '<path d="M9.5 9 a2.8 2.8 0 1 1 4.2 2.4 Q12 12.6 12 15 h-2.4 Q9.6 10.8 12 9.8 a1.2 1.2 0 1 0 -1.2 -1.2Z M10.8 17.4 h2.4 v2.4 h-2.4Z" fill="currentColor"/>',
  treasure: '<rect x="3" y="9" width="18" height="11" rx="2" fill="currentColor"/><path d="M3 9 a9 6 0 0 1 18 0Z" fill="currentColor" opacity=".7"/><rect x="10.5" y="11" width="3" height="5" fill="#0b1c26"/>',
  boss: '<path d="M12 3 Q18 4 18.5 11 L20 16 H4 L5.5 11 Q6 4 12 3Z M10 19 a2.2 2.2 0 0 0 4 0Z" fill="currentColor"/>',
  compass: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 8.5 L13.5 13.5 L8.5 15.5 L10.5 10.5Z" fill="currentColor"/>',
  bell: '<path d="M12 3 Q18 4 18.5 11 L20 16 H4 L5.5 11 Q6 4 12 3Z M10 19 a2.2 2.2 0 0 0 4 0Z" fill="currentColor"/>',
  key: '<circle cx="8" cy="14" r="5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M11.5 10.5 L20 2 M16 6 l4 4 M13 9 l3 3" stroke="currentColor" stroke-width="2.6" fill="none"/>',
  horn: '<path d="M3 10 v4 h4 l11 6 V4 L7 10Z M20 9 q2 3 0 6" fill="currentColor"/>',
  locket: '<path d="M12 20 Q3 14 3 8.5 Q3 4 7.5 4 Q10.5 4 12 7 Q13.5 4 16.5 4 Q21 4 21 8.5 Q21 14 12 20Z" fill="currentColor"/>',
  buoy: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="7 7"/>',
  anchor: '<circle cx="12" cy="5" r="2.6" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 8 v11 M6 12 h12 M4 15 q1 6 8 6 q7 0 8 -6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  moon: '<path d="M16 3 Q8 6 8 12 Q8 18 16 21 Q9 21.5 5.5 17 Q2 12.5 5 7.5 Q8.5 3 16 3Z" fill="currentColor"/>',
  pearl: '<circle cx="12" cy="13" r="7" fill="currentColor"/><circle cx="9.5" cy="10.5" r="2.2" fill="#0b1c26" opacity=".35"/>',
  storm: '<path d="M13 2 L6 13 h4.5 L8.5 22 L18 10 h-4.5Z" fill="currentColor"/>',
  chart: '<rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M6 16 Q10 9 14 12 Q17 14 18.5 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="3.5 3"/>',
  sound: '<path d="M3 10 v4 h4 l6 5 V5 L7 10Z M16 9 q2.5 3 0 6 M18.5 6.5 q4 5.5 0 11" fill="currentColor"/>',
  mute: '<path d="M3 10 v4 h4 l6 5 V5 L7 10Z M16 9 l6 6 M22 9 l-6 6" stroke="currentColor" stroke-width="2.2" fill="none"/>',
};

export function iconSvg(name, cls = '') {
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.drop}</svg>`;
}

// The layered backdrop: moon, drowned bell-tower, broken arches, waves.
// `seedNum` shifts bubbles/stars so floors feel different.
export function backdropSvg(seedNum = 1, variant = 'combat') {
  let dots = '';
  let s = seedNum * 7919 + 13;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 46; i++) {
    const x = Math.round(rnd() * 1280), y = Math.round(rnd() * 520), r = (rnd() * 2.4 + 0.8).toFixed(1);
    dots += `<circle cx="${x}" cy="${y}" r="${r}" fill="#cfeef2" opacity="${(0.25 + rnd() * 0.6).toFixed(2)}"/>`;
  }
  const tower = variant === 'title'
    ? `<g opacity=".95">
         <path d="M880 560 V210 h150 v350Z" fill="#12303e"/>
         <path d="M862 214 Q955 118 1048 214Z" fill="#1b4256"/>
         <path d="M955 188 Q986 192 988 226 L994 248 H916 L922 226 Q924 192 955 188Z" fill="#e8b64c"/>
         <circle cx="955" cy="262" r="11" fill="#b97f26"/>
         <rect x="936" y="300" width="38" height="62" rx="18" fill="#ffe9a8" opacity=".92"/>
         <rect x="900" y="400" width="26" height="44" rx="12" fill="#9fe8ff" opacity=".55"/>
         <rect x="986" y="400" width="26" height="44" rx="12" fill="#9fe8ff" opacity=".4"/>
         <path d="M880 560 V210 h150 v350" fill="none" stroke="#2a8a9e" stroke-width="3" opacity=".5"/>
       </g>`
    : `<g opacity=".8">
         <path d="M1010 470 V190 h120 v280Z" fill="#0f2a38"/>
         <path d="M996 194 Q1070 118 1144 194Z" fill="#173c4e"/>
         <path d="M1070 170 Q1094 174 1096 200 L1101 218 H1039 L1044 200 Q1046 174 1070 170Z" fill="#c9973f"/>
         <rect x="1054" y="248" width="32" height="54" rx="15" fill="#ffe9a8" opacity=".8"/>
         <path d="M120 470 V300 h84 v170Z" fill="#0f2a38"/>
         <path d="M108 304 Q162 244 216 304Z" fill="#173c4e"/>
         <rect x="146" y="330" width="30" height="48" rx="14" fill="#9fe8ff" opacity=".45"/>
       </g>`;
  return `<svg class="backdrop" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="tg-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#071826"/><stop offset=".55" stop-color="#0d3040"/><stop offset="1" stop-color="#14505c"/>
      </linearGradient>
      <radialGradient id="tg-glow" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#ffe9a8" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="800" fill="url(#tg-sky)"/>
    ${dots}
    <circle cx="1085" cy="118" r="120" fill="url(#tg-glow)"/>
    <circle cx="1085" cy="118" r="46" fill="#f4ead8"/>
    <circle cx="1068" cy="104" r="9" fill="#dccdb2"/><circle cx="1102" cy="134" r="6" fill="#dccdb2"/>
    ${tower}
    <path d="M0 560 Q160 520 340 552 Q540 588 720 550 Q920 512 1280 556 V800 H0Z" fill="#0a2e3c"/>
    <path d="M0 600 Q200 562 420 594 Q660 628 900 590 Q1100 562 1280 596 V800 H0Z" fill="#082633"/>
    <path d="M0 560 Q160 520 340 552 Q540 588 720 550 Q920 512 1280 556" fill="none" stroke="#5fb8ad" stroke-width="3" opacity=".55"/>
    <path d="M60 640 q40 -16 84 0 M420 668 q44 -18 92 0 M860 644 q40 -16 84 0 M1080 690 q36 -14 76 0" fill="none" stroke="#2a8a9e" stroke-width="4" stroke-linecap="round" opacity=".6"/>
  </svg>`;
}
