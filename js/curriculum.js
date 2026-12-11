// The skill tree. Branches hold modules; modules hold quests (lessons).
// Every branch is open; the tree shows the recommended order.
import { lessons as m11, tankPreview } from './lessons/m11.js';
import { lessons as m12, preview as p12 } from './lessons/m12.js';
import { lessons as m13, preview as p13 } from './lessons/m13.js';
import { lessons as m14, preview as p14 } from './lessons/m14.js';
import * as b2 from './lessons/b2.js';

const soon = (id, name, tag, blurb, extra = {}) => ({ id, name, tag, blurb, modules: [], ...extra });

export const branches = [
  { id: 1, name: 'Foundations', tag: 'The runtime', blurb: 'The operating system your money runs on. If cash flow is buggy, nothing else works.',
    badge: { id: 'foundations', name: 'Foundations Cleared' },
    modules: [
      { id: '1.1', name: 'Where money goes', blurb: 'Pay stubs, net worth, inflation', lessons: m11, badge: 'Cash Flow Rookie', badgeId: 'cash-flow-rookie', preview: tankPreview,
        about: 'Follow your money from paycheque to bank account. Then see what you own, what you owe, and why prices keep creeping up.' },
      { id: '1.2', name: 'Budgeting systems', blurb: '50/30/20, sinking funds, survival game', lessons: m12, badge: 'Budget Boss', badgeId: 'budget-boss', preview: p12,
        about: 'Build a budget that actually survives real life: pay yourself first, give every dollar a job, automate it, then try to survive a year.' },
      { id: '1.3', name: 'Safety nets', blurb: 'Emergency fund, HISA, CDIC, insurance', lessons: m13, badge: 'Safety Net Builder', badgeId: 'safety-net', preview: p13,
        about: 'Make sure one bad month can’t wreck you: emergency funds, the right accounts, what’s protected, and what to insure.' },
      { id: '1.4', name: 'The math of time', blurb: 'Compound interest, Rule of 72, APR vs APY', lessons: m14, badge: 'Time Bender', badgeId: 'time-bender', preview: p14,
        about: 'The cheat codes: compound interest, the Rule of 72, real vs sticker rates, and why starting at 23 is a superpower.' },
    ] },
  { id: 2, name: 'Credit and debt', tag: 'Memory management', ...b2.branch },
  soon(3, 'Accounting', 'The data model', 'Double-entry bookkeeping: every transaction balances, like a database commit.'),
  soon(4, 'Taxes and accounts', 'The yearly batch job', 'How Canadian tax works, filing your return, and TFSA vs RRSP vs FHSA.'),
  soon(5, 'Investing', 'The long-running service', 'ETFs, fees, risk, and building a simple portfolio you mostly leave alone.'),
  soon(6, 'Backtest lab', 'Optional side lab', 'Markets, trading reality checks, and why backtests lie.', { side: true }),
  soon(7, 'Growing wealth', 'The roadmap', 'Goals, income, big decisions, retirement, and your own one-page plan.'),
];

export const allModules = branches.flatMap((b) => b.modules || []);
export const findModule = (id) => allModules.find((m) => m.id === id);
export const findBranch = (id) => branches.find((b) => b.id === +id);
export const branchOf = (m) => branches.find((b) => (b.modules || []).includes(m));
export function findLesson(id) {
  for (const m of allModules) {
    const l = (m.lessons || []).find((x) => x.id === id);
    if (l) return { lesson: l, module: m };
  }
  return null;
}
