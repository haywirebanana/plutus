// Badges: collectible medals. Each one is earned once and kept forever.
import { h } from './ui.js';

// Simple 24x24 line icons drawn inside each medal.
const ICONS = {
  boot: 'M7 4h5v8l6 3v4H6zM6 19h12',
  coin: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v10M9.5 9.5c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.8-2.5 2.2-2.5 1-2.5 2.3 1.1 2 2.5 2 2.5-.8 2.5-2',
  sort: 'M4 6h16M4 12h10M4 18h6M17 14l3 3-3 3',
  umbrella: 'M3 12a9 9 0 0 1 18 0zM12 12v6a2 2 0 0 0 4 0',
  pie: 'M12 3v9h9A9 9 0 1 1 12 3M15 3.5A9 9 0 0 1 20.5 9H15z',
  crown: 'M3 18h18M4 16l-1-9 5 4 4-7 4 7 5-4-1 9z',
  book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7M8 11h5',
  jars: 'M5 8h5v12H5zM14 4h5v16h-5zM5 14h5M14 12h5',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5',
  clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l3 3',
  heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  star: 'M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.3L12 17.5 6.5 20.4l1-6.3L3 9.7l6.2-.9z',
  gem: 'M6 3h12l3 6-9 12L3 9zM3 9h18M9 3l3 18M15 3l-3 18',
  tower: 'M6 21V9l-2-2V3h3v2h2V3h6v2h2V3h3v4l-2 2v12zM10 21v-5h4v5',
};

export const BADGES = [
  { id: 'first-quest', name: 'First Steps', how: 'Finish any quest.', icon: 'boot', c1: '#93c5fd', c2: '#1d4ed8' },
  { id: 'cash-flow-rookie', name: 'Cash Flow Rookie', how: 'Pass the Module 1.1 boss quiz (6 of 8).', icon: 'coin', c1: '#fde68a', c2: '#b45309', big: true },
  { id: 'sharp-sorter', name: 'Sharp Sorter', how: 'Sort all 10 expenses right in Quest 3.', icon: 'sort', c1: '#c4b5fd', c2: '#6d28d9' },
  { id: 'rainy-day', name: 'Rainy Day Ready', how: 'Cover the $600 car repair from savings in Split the Paycheque.', icon: 'umbrella', c1: '#86efac', c2: '#15803d' },
  { id: 'perfect-split', name: 'Perfect Split', how: 'Hit exactly 50/30/20 in Split the Paycheque.', icon: 'pie', c1: '#fdba74', c2: '#c2410c' },
  { id: 'flawless', name: 'Flawless Victory', how: 'Get 8 of 8 on the Cash Flow Rookie boss quiz.', icon: 'crown', c1: '#fca5a5', c2: '#b91c1c' },
  { id: 'word-collector', name: 'Word Collector', how: 'Save 5 words to your dictionary.', icon: 'book', c1: '#99f6e4', c2: '#0f766e' },
  { id: 'budget-boss', name: 'Budget Boss', how: 'Pass the Module 1.2 boss quiz.', icon: 'jars', c1: '#93c5fd', c2: '#1e40af', big: true },
  { id: 'survivor', name: 'Survivor', how: 'Get through all 12 months of Budget Survival without touching the credit card.', icon: 'heart', c1: '#fda4af', c2: '#be123c' },
  { id: 'budget-flawless', name: 'Budget Flawless', how: 'Get every question right on the Budget Boss quiz.', icon: 'star', c1: '#a5b4fc', c2: '#4338ca' },
  { id: 'safety-net', name: 'Safety Net Builder', how: 'Pass the Module 1.3 boss quiz.', icon: 'shield', c1: '#86efac', c2: '#166534', big: true },
  { id: 'safety-flawless', name: 'Untouchable', how: 'Get every question right on the Safety Net Builder quiz.', icon: 'gem', c1: '#5eead4', c2: '#115e59' },
  { id: 'time-bender', name: 'Time Bender', how: 'Pass the Module 1.4 boss quiz.', icon: 'clock', c1: '#d8b4fe', c2: '#7e22ce', big: true },
  { id: 'speed-demon', name: 'Speed Demon', how: 'Get 7 of 8 in the Rule of 72 speed round.', icon: 'bolt', c1: '#fde047', c2: '#a16207' },
  { id: 'time-flawless', name: 'Chrono Master', how: 'Get every question right on the Time Bender quiz.', icon: 'star', c1: '#f0abfc', c2: '#a21caf' },
  { id: 'foundations', name: 'Foundations Cleared', how: 'Earn all four Module 1 boss badges.', icon: 'tower', c1: '#fcd34d', c2: '#92400e', big: true },
];
export const findBadge = (id) => BADGES.find((b) => b.id === id);

let uid = 0;
// A medal: ribbon tails, a gradient coin, a dashed inner ring, an icon and a moving shine.
export function medal(b, { size = 110, locked = false } = {}) {
  const g = 'g' + ++uid, s = 's' + uid, clip = 'c' + uid;
  const c1 = locked ? '#e5e5e0' : b.c1, c2 = locked ? '#a3a39e' : b.c2;
  return h('svg', { viewBox: '0 0 120 140', width: size, height: size * 140 / 120, class: 'medal' + (locked ? ' locked' : ''), role: 'img', 'aria-label': locked ? `${b.name} (locked)` : b.name },
    h('defs', {},
      h('linearGradient', { id: g, x1: '0', y1: '0', x2: '1', y2: '1' }, h('stop', { offset: '0', 'stop-color': c1 }), h('stop', { offset: '1', 'stop-color': c2 })),
      h('linearGradient', { id: s, x1: '0', y1: '0', x2: '1', y2: '0' },
        h('stop', { offset: '0', 'stop-color': '#fff', 'stop-opacity': '0' }), h('stop', { offset: '.5', 'stop-color': '#fff', 'stop-opacity': '.65' }), h('stop', { offset: '1', 'stop-color': '#fff', 'stop-opacity': '0' })),
      h('clipPath', { id: clip }, h('circle', { cx: 60, cy: 76, r: 44 }))),
    // ribbon
    h('path', { d: 'M34 4h22l-8 46H26z', fill: locked ? '#cfcfca' : c2, opacity: '.9' }),
    h('path', { d: 'M64 4h22l8 46H72z', fill: locked ? '#bdbdb8' : c1 }),
    // coin
    h('circle', { cx: 60, cy: 76, r: 48, fill: locked ? '#bdbdb8' : c2 }),
    h('circle', { cx: 60, cy: 76, r: 44, fill: `url(#${g})` }),
    h('circle', { cx: 60, cy: 76, r: 36, fill: 'none', stroke: '#fff', 'stroke-opacity': '.55', 'stroke-width': 2, 'stroke-dasharray': '3 4' }),
    h('g', { transform: 'translate(40 56) scale(1.67)', fill: 'none', stroke: locked ? '#8a8a85' : '#fff', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
      locked ? h('path', { d: 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5z' }) : h('path', { d: ICONS[b.icon] })),
    locked ? null : h('g', { 'clip-path': `url(#${clip})` }, h('rect', { class: 'shine', x: -60, y: 20, width: 40, height: 120, fill: `url(#${s})`, transform: 'rotate(20 60 76)' })));
}
