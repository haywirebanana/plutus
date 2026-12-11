// Branch 2 · Credit and debt
import './deep2.js'; // must load before the modules so quests pick up their deep dives
import { module as m21 } from './m21.js';
import { module as m22 } from './m22.js';
import { module as m23 } from './m23.js';
import { module as m24 } from './m24.js';
import { module as m25 } from './m25.js';

export const branch = {
  blurb: 'Debt is borrowed memory. Used well it lets you do more; leaked, it crashes the system with interest.',
  c1: '#fdba74', c2: '#c2410c',
  badge: { id: 'credit-cleared', name: 'Debt Master', icon: 'crown' },
  extras: [
    { id: 'fee-hunter', name: 'Fee Hunter', how: 'Spot every fee trap in Quest 2.1.5.', icon: 'receipt', c1: '#fca5a5', c2: '#991b1b' },
    { id: 'myth-buster', name: 'Myth Buster', how: 'Ace the credit myths lightning round in 2.2.3.', icon: 'bolt', c1: '#fde047', c2: '#a16207' },
    { id: 'score-climber', name: 'Score Climber', how: 'Finish the 24-month score simulator at 760+.', icon: 'gauge', c1: '#86efac', c2: '#15803d' },
    { id: 'debt-slayer', name: 'Debt Slayer', how: 'Build a payoff plan that clears the debt in 24 months or less.', icon: 'flag', c1: '#93c5fd', c2: '#1e3a8a' },
  ],
  modules: [m21, m22, m23, m24, m25],
};
