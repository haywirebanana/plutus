// The skill tree. Branches hold modules; modules hold lessons.
// Only modules with `lessons` are playable; the rest show as "coming soon".
import { lessons as m11 } from './lessons/m11.js';

export const branches = [
  { id: 1, name: 'Foundations', tag: 'The runtime', analogy: 'The operating system your money runs on.',
    modules: [
      { id: '1.1', name: 'Where money goes', blurb: 'Pay stubs, net worth, inflation', lessons: m11, badge: 'Cash Flow Rookie' },
      { id: '1.2', name: 'Budgeting systems', blurb: '50/30/20, sinking funds, survival game', count: 7 },
      { id: '1.3', name: 'Safety nets', blurb: 'Emergency fund, HISA, CDIC, insurance', count: 5 },
      { id: '1.4', name: 'The math of time', blurb: 'Compound interest, Rule of 72, APR vs APY', count: 6 },
    ] },
  { id: 2, name: 'Credit and debt', tag: 'Memory management' },
  { id: 3, name: 'Accounting', tag: 'The data model' },
  { id: 4, name: 'Taxes and accounts', tag: 'The yearly batch job' },
  { id: 5, name: 'Investing', tag: 'The long-running service' },
  { id: 6, name: 'Backtest lab', tag: 'Optional side lab', side: true },
  { id: 7, name: 'Growing wealth', tag: 'The roadmap' },
];

export const allModules = branches.flatMap((b) => b.modules || []);
export const findModule = (id) => allModules.find((m) => m.id === id);
export function findLesson(id) {
  for (const m of allModules) {
    const l = (m.lessons || []).find((x) => x.id === id);
    if (l) return { lesson: l, module: m };
  }
  return null;
}
