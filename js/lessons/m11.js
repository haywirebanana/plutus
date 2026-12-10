// Module 1.1 · Where money goes
// Each lesson is a list of steps. A step is a function (api) => Node.
//   api.gate(msg) disables "Next" until api.open() is called.
//   api.setScore(0..1) scales the XP earned (games and quizzes).
import { h, money, analogy, question } from '../ui.js';

// ---------------------------------------------------------------------------
// Shared visual: the money tank
// ---------------------------------------------------------------------------
function tank({ w = 440, compact = false } = {}) {
  const H = 250;
  const svg = h('svg', { viewBox: `0 0 440 ${H}`, width: '100%', style: { maxWidth: w + 'px', display: 'block' }, role: 'img', 'aria-label': 'Animated money tank: income flows in, spending drains out, savings flow to a second tank' });
  const pipe = (d, color, extra = '') => h('path', { d, fill: 'none', stroke: color, 'stroke-width': 10, 'stroke-linecap': 'round', class: 'flow ' + extra });
  const pipeBg = (d) => h('path', { d, fill: 'none', stroke: '#e3e2dc', 'stroke-width': 16, 'stroke-linecap': 'round' });
  const inD = 'M10 30 H120 V70', outD = 'M150 222 V238 H20', saveD = 'M280 200 H330';
  const inFlow = pipe(inD, '#2563eb'), outFlow = pipe(outD, '#c2410c'), saveFlow = pipe(saveD, '#15803d');
  const waterA = h('rect', { x: 102, y: 140, width: 176, height: 70, fill: '#93c5fd', class: 'water' });
  const waterB = h('rect', { x: 332, y: 180, width: 86, height: 30, fill: '#86efac', class: 'water' });
  const labelB = h('text', { x: 375, y: 232, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 600, fill: '#1c1c1a' }, 'Future you');
  const valB = h('text', { x: 375, y: 128, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#15803d' }, '');
  svg.append(
    pipeBg(inD), pipeBg(outD), pipeBg(saveD), inFlow, outFlow, saveFlow,
    h('rect', { x: 100, y: 70, width: 180, height: 142, rx: 10, fill: '#f8fafc', stroke: '#1c1c1a', 'stroke-width': 2 }),
    waterA,
    h('text', { x: 190, y: 100, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#1c1c1a' }, 'Your account'),
    h('rect', { x: 330, y: 140, width: 90, height: 72, rx: 8, fill: '#f8fafc', stroke: '#1c1c1a', 'stroke-width': 2 }),
    waterB, labelB, valB,
    compact ? null : h('text', { x: 14, y: 20, 'font-size': 12, 'font-weight': 600, fill: '#2563eb' }, 'Income (paycheque)'),
    compact ? null : h('text', { x: 20, y: 228, 'font-size': 12, 'font-weight': 600, fill: '#c2410c' }, 'Expenses'),
    compact ? null : h('text', { x: 300, y: 190, 'font-size': 11, 'font-weight': 600, fill: '#15803d', 'text-anchor': 'middle' }, 'Savings'),
  );
  function set({ income, spend, saved }) {
    const left = income - spend;
    const speed = (v) => Math.max(0.35, 2.4 - v / 2500) + 's';
    inFlow.style.animationDuration = speed(income);
    outFlow.style.animationDuration = speed(spend);
    saveFlow.classList.toggle('off', left <= 0);
    saveFlow.style.animationDuration = speed(Math.max(left, 1) * 3);
    // tank A rises a little if money stays, sinks if you overspend
    const lvlA = Math.max(8, Math.min(120, 70 + left / 25));
    waterA.setAttribute('y', 210 - lvlA); waterA.setAttribute('height', lvlA);
    waterA.setAttribute('fill', left < 0 ? '#fdba74' : '#93c5fd');
    const yearly = saved ?? left * 12;
    const lvlB = Math.max(0, Math.min(70, Math.abs(yearly) / 300));
    waterB.setAttribute('y', 210 - lvlB); waterB.setAttribute('height', lvlB);
    waterB.setAttribute('fill', yearly < 0 ? '#fb923c' : '#86efac');
    labelB.textContent = yearly < 0 ? 'Debt' : 'Future you';
    valB.textContent = compact ? '' : (yearly < 0 ? '−' : '+') + money(Math.abs(yearly)).replace('$', '$') + '/yr';
    valB.setAttribute('fill', yearly < 0 ? '#c2410c' : '#15803d');
  }
  return { el: svg, set };
}

export function tankPreview() {
  const t = tank({ compact: true });
  t.set({ income: 3200, spend: 2600, saved: 6000 });
  t.el.style.width = '100%'; t.el.style.height = '100%';
  return t.el;
}

const slider = ({ label, min, max, step, value, fmt = money, oninput }) => {
  const out = h('span', {}, fmt(value));
  const id = 'r' + Math.random().toString(36).slice(2, 8);
  const input = h('input', { type: 'range', id, min, max, step, value, oninput: (e) => { out.textContent = fmt(+e.target.value); oninput(+e.target.value); } });
  return h('div', { class: 'control' }, h('label', { for: id }, label, out), input);
};

const intro = (eyebrow, title, lead) => [h('span', { class: 'eyebrow' }, eyebrow), h('h1', {}, title), h('p', { class: 'lead' }, lead)];

// ---------------------------------------------------------------------------
// 1.1.1 The three pipes
// ---------------------------------------------------------------------------
const pipes = {
  id: '1.1.1', title: 'Income, expenses, savings: the three pipes', kind: 'lesson',
  format: 'Animated water tank', level: 'Beginner', minutes: 4, xp: 30,
  takeaway: 'Savings is not what is left over by accident. It is a pipe you choose to open, and the gap between income and spending is what fills it.',
  steps: [
    () => {
      const t = tank(); t.set({ income: 3200, spend: 2700 });
      return [...intro('Quest 1', 'Your money is plumbing',
        'Every dollar you ever earn does one of three things: it flows in, it flows out, or it gets stored for later. Personal finance is mostly the art of adjusting those three pipes.'),
      h('div', { class: 'two-col' }, t.el,
        h('ul', { class: 'keypoints' },
          h('li', {}, h('strong', {}, 'Income'), ' is the pipe in: your paycheque, side gigs, interest.'),
          h('li', {}, h('strong', {}, 'Expenses'), ' drain out: rent, food, Netflix.'),
          h('li', {}, h('strong', {}, 'Savings'), ' is a second tank, for future you.'))),
      analogy('Like a bathtub.', 'If the tap runs faster than the drain, the tub fills. If the drain wins, it empties no matter how big the tap is. A high salary with a bigger drain still ends in an empty tub.')];
    },
    (api) => {
      const t = tank();
      let income = 3200, spend = 3000;
      const leftEl = h('div', { class: 'big-num' });
      const note = h('p', { class: 'muted' });
      let triedNeg = false, triedPos = false;
      api.gate('Try making the drain win, then the tap win');
      const update = () => {
        const left = income - spend;
        t.set({ income, spend });
        leftEl.textContent = (left >= 0 ? '+' : '') + money(left) + ' / month';
        leftEl.style.color = left >= 0 ? 'var(--green)' : 'var(--orange)';
        note.textContent = left > 0 ? `In a year, future you has about ${money(left * 12)}.` : left === 0 ? 'Break-even: nothing is saved, nothing is borrowed.' : `Spending more than you earn: ${money(-left * 12)} of debt in a year, usually on a credit card at about 20% interest.`;
        if (left < 0) triedNeg = true;
        if (left > 300) triedPos = true;
        if (triedNeg && triedPos) api.open();
      };
      update();
      return [h('span', { class: 'eyebrow' }, 'Play with it'), h('h2', {}, 'Open and close the pipes'),
        h('p', { class: 'lead' }, 'Drag the sliders. Make spending beat income, then flip it around and watch the green tank.'),
        h('div', { class: 'two-col' }, t.el, h('div', { class: 'stack' },
          slider({ label: 'Monthly take-home income', min: 1500, max: 6000, step: 100, value: income, oninput: (v) => { income = v; update(); } }),
          slider({ label: 'Monthly spending', min: 1000, max: 6000, step: 100, value: spend, oninput: (v) => { spend = v; update(); } }),
          h('div', {}, h('span', { class: 'eyebrow' }, 'Left over'), leftEl), note))];
    },
    (api) => {
      api.gate('Answer to continue');
      return question({
        q: 'Sam takes home $4,500 a month and spends $4,700. Alex takes home $3,000 and spends $2,600. Who is building wealth?',
        options: ['Sam, because the income is higher', 'Alex, because money is left over each month', 'Both, since they both have jobs'],
        answer: 1,
        explain: 'Wealth comes from the gap, not the size of the tap. Alex stores $400 a month; Sam leaks $200 a month into debt.',
      }, () => api.open());
    },
  ],
};

// ---------------------------------------------------------------------------
// 1.1.2 Gross vs net pay
// ---------------------------------------------------------------------------
// Approximate 2026 monthly numbers for a $48,000/yr salary in Alberta.
const STUB = { gross: 4000, lines: [
  { key: 'CPP', amt: 221, clue: 'About 5.95% of pay (above the first $3,500 a year). Builds your government pension.' },
  { key: 'EI', amt: 65, clue: 'About 1.63% of pay. Insurance that pays you if you lose your job.' },
  { key: 'Income tax', amt: 474, clue: 'Federal plus Alberta. Usually the biggest slice.' },
  { key: 'Benefits', amt: 40, clue: 'Your share of the work health and dental plan.' },
] };
const paystub = {
  id: '1.1.2', title: 'Gross vs net pay: reading your pay stub', kind: 'lesson',
  format: 'Label-the-pay-stub game', level: 'Beginner', minutes: 5, xp: 30,
  takeaway: 'Gross is the number on your offer letter. Net is the number that hits your bank. Always budget with net.',
  steps: [
    () => [...intro('Quest 2', 'Why your paycheque looks smaller',
      'Your salary is $48,000 a year, which is $4,000 a month. But only about $3,200 lands in your account. The gap is deductions, taken off before you ever see the money.'),
      analogy('Like a pizza delivered with slices missing.', 'Gross pay is the whole pizza. CPP, EI, and income tax each take a slice on the way to your door. Net pay is what is left in the box.'),
      h('ul', { class: 'keypoints' },
        h('li', {}, h('strong', {}, 'Gross pay:'), ' what you earn before anything is taken off.'),
        h('li', {}, h('strong', {}, 'Deductions:'), ' amounts your employer withholds and sends to the government or your benefits plan.'),
        h('li', {}, h('strong', {}, 'Net pay:'), ' what actually reaches your bank. Also called take-home pay.'))],
    (api) => {
      api.gate('Label every deduction to continue');
      let picked = null, mistakes = 0;
      const placed = {};
      const chips = STUB.lines.map((l) => l.key).sort().map((k) => {
        const c = h('button', { class: 'chip', type: 'button', onclick: () => { if (c.classList.contains('used')) return; picked = k; chips.forEach((x) => x.classList.toggle('picked', x === c)); } }, k);
        return c;
      });
      const status = h('p', { class: 'muted' }, 'Tap a label, then tap the line it belongs to.');
      const rows = STUB.lines.map((l) => {
        const slot = h('button', { class: 'slot', type: 'button', 'aria-label': 'Label for ' + money(l.amt) + ' deduction', onclick: () => {
          if (placed[l.key] || !picked) return;
          if (picked === l.key) {
            placed[l.key] = true; slot.textContent = l.key; slot.className = 'slot right'; slot.disabled = true;
            chips.find((c) => c.textContent === l.key).classList.add('used');
            chips.forEach((c) => c.classList.remove('picked')); picked = null;
            if (Object.keys(placed).length === STUB.lines.length) {
              status.textContent = mistakes ? `All labelled with ${mistakes} slip${mistakes > 1 ? 's' : ''}. Nice recovery.` : 'Perfect, no mistakes!';
              api.open();
            }
          } else {
            mistakes++; slot.className = 'slot wrong'; slot.textContent = picked + '?';
            setTimeout(() => { if (!placed[l.key]) { slot.className = 'slot'; slot.textContent = 'Drop label'; } }, 700);
          }
        } }, 'Drop label');
        return h('div', { class: 'stub-line' }, h('span', { class: 'clue' }, l.clue), slot, h('span', { class: 'amt' }, '−' + money(l.amt)));
      });
      return [h('span', { class: 'eyebrow' }, 'Mini-game'), h('h2', {}, 'Label the pay stub'),
        h('div', { class: 'chips' }, chips),
        h('div', { class: 'stub' },
          h('div', { class: 'stub-head' }, h('span', {}, 'Acme Corp · Pay statement'), h('span', {}, 'Monthly · Alberta')),
          h('div', { class: 'stub-line gross' }, h('span', {}, 'Gross pay'), h('span'), h('span', { class: 'amt' }, money(STUB.gross))),
          rows,
          h('div', { class: 'stub-line total' }, h('span', {}, 'Net pay (deposited)'), h('span'), h('span', { class: 'amt' }, money(3200)))),
        status,
        h('p', { class: 'muted', style: { fontSize: '13px' } }, 'Numbers are rounded estimates for 2026. Real stubs vary with your province, benefits and tax credits.')];
    },
    () => {
      const cols = [{ label: 'Gross', v: 4000, c: '#2563eb', base: 0 }, ...STUB.lines.map((l, i) => ({ label: l.key, v: l.amt, c: '#fb923c', base: 4000 - STUB.lines.slice(0, i + 1).reduce((s, x) => s + x.amt, 0) })), { label: 'Net', v: 3200, c: '#15803d', base: 0 }];
      const AREA = 170;
      const bars = cols.map((c) => {
        const bar = h('div', { class: 'wf-bar', style: { background: c.c, height: '0px', position: 'absolute', left: 0, right: 0, bottom: (c.base / 4000 * AREA) + 'px' } });
        return { c, bar, col: h('div', { class: 'wf-col' },
          h('span', { class: 'wf-val' }, (c.label === 'Gross' || c.label === 'Net' ? '' : '−') + money(c.v)),
          h('div', { style: { position: 'relative', width: '100%', height: AREA + 'px' } }, bar),
          h('span', {}, c.label)) };
      });
      const wf = h('div', { class: 'waterfall', style: { height: 'auto' } }, bars.map((b) => b.col));
      setTimeout(() => bars.forEach(({ c, bar }, i) => setTimeout(() => { bar.style.height = (c.v / 4000 * AREA) + 'px'; }, i * 200)), 60);
      return [h('span', { class: 'eyebrow' }, 'The waterfall'), h('h2', {}, 'From $4,000 to $3,200'),
        h('p', { class: 'lead' }, 'Watch each slice come off. About 20% of this paycheque never reaches the bank.'), wf,
        analogy('Not all of it is lost.', 'CPP is forced retirement saving, EI is job-loss insurance, and some income tax comes back as a refund each spring if too much was withheld. Branch 4 covers that.')];
    },
  ],
};

// ---------------------------------------------------------------------------
// 1.1.3 Fixed vs variable vs irregular
// ---------------------------------------------------------------------------
const EXPENSES = [
  { what: 'Rent: $1,450', a: 'fixed', why: 'Same amount, every month, set by your lease.' },
  { what: 'Groceries', a: 'variable', why: 'Every month, but the amount moves with what you buy.' },
  { what: 'Car insurance renewal: $1,300/yr', a: 'irregular', why: 'Once a year. Easy to forget until the bill shows up.' },
  { what: 'Phone plan: $55', a: 'fixed', why: 'Locked in by your contract.' },
  { what: 'Gas for the car', a: 'variable', why: 'Depends on how much you drive and pump prices.' },
  { what: 'Christmas gifts', a: 'irregular', why: 'Totally predictable, yet it surprises budgets every December.' },
  { what: 'Eating out', a: 'variable', why: 'Monthly-ish, and the amount is up to you.' },
  { what: 'Netflix subscription', a: 'fixed', why: 'Same charge each month until you cancel.' },
  { what: 'Winter tires', a: 'irregular', why: 'Every few years, and in Edmonton, not optional.' },
  { what: 'Electricity and heat', a: 'variable', why: 'Monthly, but January in Alberta costs far more than July.' },
];
const BINS = [
  { k: 'fixed', name: 'Fixed', hint: 'Same amount every month', color: '#2563eb' },
  { k: 'variable', name: 'Variable', hint: 'Every month, amount changes', color: '#c2410c' },
  { k: 'irregular', name: 'Irregular', hint: 'A few times a year', color: '#7c3aed' },
];
const sortGame = {
  id: '1.1.3', title: 'Fixed, variable, irregular: sort the expenses', kind: 'game',
  format: 'Sort-the-expense game', level: 'Beginner', minutes: 4, xp: 30,
  takeaway: 'Fixed costs are easy to plan, variable ones are where you can trim, and irregular ones wreck budgets unless you save a little each month for them.',
  steps: [
    () => [...intro('Quest 3', 'Not all bills behave the same',
      'Expenses come in three personalities. Knowing which is which tells you where you can cut and what will ambush you.'),
      h('div', { class: 'bins' }, BINS.map((b) => h('div', { class: 'bin', style: { borderColor: b.color } }, h('strong', { style: { color: b.color } }, b.name), h('small', {}, b.hint)))),
      analogy('Like weather.', 'Fixed costs are the climate: you know them all year. Variable costs are daily weather: they swing, but within a range. Irregular costs are the hailstorm in July: rare, predictable in hindsight, and expensive if you have no umbrella.')],
    (api) => {
      api.gate('Sort all 10 cards');
      const deck = [...EXPENSES].sort(() => Math.random() - 0.5);
      let i = 0, right = 0;
      const counts = { fixed: 0, variable: 0, irregular: 0 };
      const cardBox = h('div', { style: { display: 'flex', justifyContent: 'center', minHeight: '120px' } });
      const fb = h('div', { style: { minHeight: '56px' } });
      const prog = h('span', { class: 'pill' });
      const countEls = {};
      const bins = BINS.map((b) => {
        countEls[b.k] = h('span', { class: 'count', style: { color: b.color } }, '0');
        return h('button', { class: 'bin', type: 'button', style: { borderColor: b.color }, onclick: () => choose(b.k) },
          h('strong', { style: { color: b.color } }, b.name), h('small', {}, b.hint), countEls[b.k]);
      });
      const show = () => {
        prog.textContent = `${Math.min(i + 1, deck.length)} / ${deck.length} · ${right} right`;
        if (i >= deck.length) {
          cardBox.replaceChildren(h('div', { class: 'sort-card' }, h('div', { class: 'what' }, `${right} / ${deck.length} sorted right`),
            h('p', { class: 'muted' }, right >= 8 ? 'Sharp eye.' : 'Irregular costs fool almost everyone at first.')));
          bins.forEach((b) => (b.disabled = true));
          api.setScore(Math.max(0.4, right / deck.length));
          api.open();
          return;
        }
        cardBox.replaceChildren(h('div', { class: 'sort-card' }, h('span', { class: 'eyebrow' }, 'Which type?'), h('div', { class: 'what' }, deck[i].what)));
      };
      function choose(k) {
        const card = deck[i];
        if (!card) return;
        const ok = card.a === k;
        if (ok) right++;
        counts[card.a]++; countEls[card.a].textContent = counts[card.a];
        fb.replaceChildren(h('div', { class: 'feedback ' + (ok ? 'good' : 'bad') }, h('strong', {}, ok ? 'Yes. ' : `It's ${card.a}. `), card.why));
        i++; show();
      }
      show();
      return [h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('h2', {}, 'Sort the expenses'), prog), cardBox, h('div', { class: 'bins' }, bins), fb];
    },
    () => [h('span', { class: 'eyebrow' }, 'Pro move'), h('h2', {}, 'Turn irregular into fixed'),
      h('p', { class: 'lead' }, 'Car insurance is $1,300 a year. Instead of a surprise bill, set aside $1,300 ÷ 12 ≈ $108 every month into a separate bucket. When the bill comes, the money is waiting.'),
      h('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-end', height: '150px' } },
        Array.from({ length: 12 }, (_, m) => h('div', { style: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', height: '100%', justifyContent: 'flex-end' } },
          h('div', { style: { width: '100%', height: ((m + 1) / 12 * 100) + '%', background: m === 11 ? '#15803d' : '#bbf7d0', borderRadius: '5px 5px 0 0', animation: `rise .4s ${m * 60}ms both` } }),
          h('small', { class: 'muted', style: { fontSize: '11px' } }, 'JFMAMJJASOND'[m])))),
      h('p', { class: 'muted' }, 'This is called a sinking fund. You will build a few of them in Module 1.2.')],
  ],
};

// ---------------------------------------------------------------------------
// 1.1.4 Net worth
// ---------------------------------------------------------------------------
const ITEMS = [
  { n: 'Chequing account', v: 2400, t: 'asset' },
  { n: 'TFSA savings', v: 7500, t: 'asset' },
  { n: 'Car (what it would sell for)', v: 14000, t: 'asset' },
  { n: 'Gaming PC and laptop', v: 1800, t: 'asset' },
  { n: 'Student loan', v: -16000, t: 'debt' },
  { n: 'Car loan', v: -9500, t: 'debt' },
  { n: 'Credit card balance', v: -1300, t: 'debt' },
];
const netWorth = {
  id: '1.1.4', title: 'Net worth: your personal scoreboard', kind: 'lesson',
  format: 'Live net-worth scale', level: 'Beginner', minutes: 5, xp: 30,
  takeaway: 'Net worth = what you own − what you owe. Income is a speed; net worth is the distance you have actually travelled.',
  steps: [
    () => [...intro('Quest 4', 'One number to rule them all',
      'Income tells you how fast money arrives. Net worth tells you where you actually stand. It is everything you own, minus everything you owe.'),
      h('div', { class: 'big-num', style: { textAlign: 'center', fontSize: '28px' } },
        h('span', { style: { color: 'var(--green)' } }, 'Assets'), ' − ', h('span', { style: { color: 'var(--orange)' } }, 'Liabilities'), ' = Net worth'),
      analogy('Like a game scoreboard.', 'Assets are points you have scored. Liabilities are penalties. A big salary is a fast player, but the scoreboard is what decides who is winning. A doctor with $300k of loans can have a lower score than a barista with no debt.')],
    (api) => {
      api.gate('Add every item to see your full picture');
      const on = new Set();
      const aBar = h('div', { class: 'colbar', style: { background: '#15803d', height: '0' } });
      const dBar = h('div', { class: 'colbar', style: { background: '#c2410c', height: '0' } });
      const nBar = h('div', { class: 'colbar', style: { background: '#2563eb', height: '0' } });
      const aVal = h('span'), dVal = h('span'), nVal = h('span');
      const total = h('div', { class: 'big-num' });
      const SCALE = 26000;
      const btns = ITEMS.map((it, idx) => {
        const b = h('button', { class: 'item ' + it.t, type: 'button', 'aria-pressed': 'false', onclick: () => {
          on.has(idx) ? on.delete(idx) : on.add(idx);
          b.classList.toggle('on', on.has(idx)); b.setAttribute('aria-pressed', on.has(idx));
          b.querySelector('.box').textContent = on.has(idx) ? '✓' : '';
          update();
        } }, h('span', { class: 'box' }), h('span', { class: 'iname' }, it.n), h('span', { class: 'ival' }, (it.v > 0 ? '+' : '') + money(it.v)));
        return b;
      });
      function update() {
        let a = 0, d = 0;
        on.forEach((i) => (ITEMS[i].v > 0 ? (a += ITEMS[i].v) : (d -= ITEMS[i].v)));
        const n = a - d;
        aBar.style.height = Math.min(100, a / SCALE * 100) + '%'; aVal.textContent = money(a);
        dBar.style.height = Math.min(100, d / SCALE * 100) + '%'; dVal.textContent = money(d);
        nBar.style.height = Math.min(100, Math.abs(n) / SCALE * 100) + '%'; nBar.style.background = n < 0 ? '#fb923c' : '#2563eb';
        nVal.textContent = money(n);
        total.textContent = 'Net worth: ' + money(n);
        total.style.color = n < 0 ? 'var(--orange)' : 'var(--ink)';
        if (on.size === ITEMS.length) api.open();
      }
      update();
      return [h('span', { class: 'eyebrow' }, 'Build a balance sheet'), h('h2', {}, "Meet Jordan, 27, in Edmonton"),
        h('p', { class: 'lead' }, 'Tap each thing Jordan owns or owes and watch the scale move.'),
        h('div', { class: 'two-col' }, h('div', { class: 'items' }, btns),
          h('div', { class: 'stack', style: { alignItems: 'center' } },
            h('div', { class: 'scale' },
              h('div', { class: 'col' }, aVal, aBar, h('span', {}, 'Own')),
              h('div', { class: 'col' }, dVal, dBar, h('span', {}, 'Owe')),
              h('div', { class: 'col' }, nVal, nBar, h('span', {}, 'Net'))), total))];
    },
    (api) => {
      api.gate('Answer to continue');
      return question({
        q: 'Jordan buys a $30,000 car entirely with a $30,000 loan. What happens to net worth the day after?',
        options: ['Goes up $30,000: a new asset', 'Goes down $30,000: a new debt', 'Roughly unchanged at first, then drops as the car loses value'],
        answer: 2,
        explain: 'Day one, +$30k asset and −$30k loan cancel out. But cars depreciate maybe 15–20% in year one, while the loan only shrinks as you pay it. The scoreboard quietly slides.',
      }, () => api.open());
    },
  ],
};

// ---------------------------------------------------------------------------
// 1.1.5 Inflation
// ---------------------------------------------------------------------------
const BASKET = ['Coffee', 'Bread', 'Eggs', 'Milk', 'Apples', 'Pasta', 'Cheese', 'Chicken', 'Rice', 'Bananas'];
const inflation = {
  id: '1.1.5', title: 'Inflation: why $100 buys less every year', kind: 'lesson',
  format: 'Shrinking-dollar animation', level: 'Intermediate', minutes: 5, xp: 40,
  takeaway: 'Cash under the mattress loses about 2% a year. That is why savings should earn interest, and long-term money should be invested.',
  steps: [
    () => [...intro('Quest 5', 'The slow leak',
      'Prices tend to rise a little every year. Canada measures this with the Consumer Price Index (CPI), a basket of things people buy. The Bank of Canada aims to keep inflation around 2% a year.'),
      analogy('Like a slow leak in your tank.', 'You do not notice a 2% leak this month. But leave cash sitting for 20 years and about a third of its buying power has quietly drained away.'),
      h('ul', { class: 'keypoints' },
        h('li', {}, h('strong', {}, '2%:'), ' the Bank of Canada target. Normal, healthy-ish.'),
        h('li', {}, h('strong', {}, '6.8%:'), ' Canada’s inflation for 2022, the highest in about 40 years. Groceries felt it.'),
        h('li', {}, h('strong', {}, 'The fix:'), ' money that grows faster than inflation keeps its power.'))],
    (api) => {
      api.gate('Slide time forward at least 20 years');
      let years = 0, rate = 0.02;
      const bill = h('div', { class: 'bill' }, h('span', {}, '$100'));
      const worth = h('div', { class: 'big-num' });
      const caption = h('p', { class: 'muted' });
      const goods = BASKET.map((g) => h('span', { class: 'good' }, g));
      const yr = h('span');
      const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Inflation rate' },
        [[0.02, '2% target'], [0.03, '3%'], [0.068, '6.8% (2022)']].map(([r, l]) => {
          const b = h('button', { type: 'button', class: r === rate ? 'on' : '', onclick: () => { rate = r; [...seg.children].forEach((x) => x.classList.toggle('on', x === b)); update(); } }, l);
          return b;
        }));
      function update() {
        const power = 100 / Math.pow(1 + rate, years);
        bill.style.transform = `scale(${Math.max(0.2, power / 100)})`;
        worth.textContent = money(power);
        yr.textContent = years + (years === 1 ? ' year' : ' years');
        const priceThen = 100 * Math.pow(1 + rate, years);
        caption.textContent = years ? `A basket that costs $100 today would cost about ${money(priceThen)} in ${years} years. Your $100 bill buys only ${Math.round(power)}% of it.` : 'Today: $100 buys the whole basket.';
        const keep = Math.round(power / 10);
        goods.forEach((g, i) => g.classList.toggle('gone', i >= keep));
        if (years >= 20) api.open();
      }
      update();
      return [h('span', { class: 'eyebrow' }, 'Time machine'), h('h2', {}, 'Watch $100 shrink'),
        h('div', { class: 'two-col' },
          h('div', { class: 'stack', style: { alignItems: 'center' } }, h('div', { class: 'bill-stage' }, bill), h('div', {}, h('span', { class: 'eyebrow' }, 'Buying power: '), worth)),
          h('div', { class: 'stack' },
            h('div', { class: 'control' }, h('label', { for: 'yrs' }, 'Years from now', yr),
              h('input', { type: 'range', id: 'yrs', min: 0, max: 40, step: 1, value: 0, oninput: (e) => { years = +e.target.value; update(); } })),
            seg, h('div', { class: 'basket' }, goods), caption))];
    },
    (api) => {
      api.gate('Answer to continue');
      return question({
        q: 'Your savings account pays 1.5% interest and inflation is 2.5%. What is really happening to your money?',
        options: ['It is growing 1.5% a year', 'It is losing about 1% of buying power a year', 'It is safe, since the balance never goes down'],
        answer: 1,
        explain: 'The number goes up, but prices go up faster. What matters is the real return: 1.5% − 2.5% ≈ −1%. Module 1.3 shows where to keep cash so it at least keeps pace.',
      }, () => api.open());
    },
  ],
};

// ---------------------------------------------------------------------------
// 1.1.6 Split the Paycheque (game)
// ---------------------------------------------------------------------------
const PAY = 3200, STEP = 100;
const splitGame = {
  id: '1.1.6', title: 'Payday challenge: Split the Paycheque', kind: 'game',
  format: 'Budget game + surprise event', level: 'Beginner', minutes: 5, xp: 50,
  takeaway: 'Give every dollar a job before you spend it, and always give some of them the job of "future emergency." Surprise costs are only a crisis when nothing is set aside.',
  steps: [
    () => [...intro('Quest 6 · Game', 'Your $3,200 just landed',
      'This is the net pay from Quest 2. Split it between three jars. Once you lock it in, life will throw something at you.'),
      h('div', { class: 'bins' },
        h('div', { class: 'bin', style: { borderColor: '#2563eb' } }, h('strong', { style: { color: '#2563eb' } }, 'Needs'), h('small', {}, 'Rent, groceries, transit, phone')),
        h('div', { class: 'bin', style: { borderColor: '#c2410c' } }, h('strong', { style: { color: '#c2410c' } }, 'Wants'), h('small', {}, 'Eating out, games, trips')),
        h('div', { class: 'bin', style: { borderColor: '#15803d' } }, h('strong', { style: { color: '#15803d' } }, 'Savings + debt'), h('small', {}, 'Emergency fund, TFSA, paying cards'))),
      analogy('A popular starting point is 50/30/20.', 'Half to needs, 30% to wants, 20% to savings. It is a guideline, not a law. Your score rewards a sensible split and being ready for surprises.')],
    (api) => {
      api.gate('Assign every dollar and lock it in');
      const s = { needs: 0, wants: 0, savings: 0 };
      let locked = false;
      const defs = [
        { k: 'needs', name: 'Needs', hint: 'Rent, groceries, transit, phone', color: '#2563eb' },
        { k: 'wants', name: 'Wants', hint: 'Eating out, games, trips', color: '#c2410c' },
        { k: 'savings', name: 'Savings + debt', hint: 'Emergency fund, TFSA, cards', color: '#15803d' },
      ];
      const leftFill = h('div', { class: 'bar-fill', style: { background: 'var(--ink)', width: '100%' } });
      const leftAmt = h('span', { class: 'big-num', style: { fontSize: '24px', minWidth: '90px', textAlign: 'right' } });
      const lockBtn = h('button', { class: 'btn', type: 'button', onclick: lockIn }, 'Lock it in');
      const result = h('div', { class: 'stack' });
      const ui = defs.map((d) => {
        const fill = h('div', { class: 'jar-fill', style: { background: d.color, height: '0%' } });
        const pct = h('span', { class: 'jar-pct' }, '0%');
        const amt = h('span', { class: 'amt' }, '$0');
        const dec = h('button', { type: 'button', 'aria-label': `Remove $100 from ${d.name}`, onclick: () => { s[d.k] = Math.max(0, s[d.k] - STEP); render(); } }, '−');
        const inc = h('button', { type: 'button', 'aria-label': `Add $100 to ${d.name}`, onclick: () => { if (left() > 0) { s[d.k] += STEP; render(); } } }, '+');
        const card = h('div', { class: 'card bucket' },
          h('div', {}, h('strong', { style: { fontSize: '17px', color: d.color } }, d.name), h('div', { class: 'muted', style: { fontSize: '12px' } }, d.hint)),
          h('div', { class: 'jar' }, fill, pct), h('div', { class: 'stepper' }, dec, amt, inc));
        return { d, fill, pct, amt, dec, inc, card };
      });
      const left = () => PAY - s.needs - s.wants - s.savings;
      function render() {
        const l = left();
        leftFill.style.width = (l / PAY * 100) + '%';
        leftAmt.textContent = money(l);
        ui.forEach(({ d, fill, pct, amt, dec, inc }) => {
          const p = Math.round(s[d.k] / PAY * 100);
          fill.style.height = p + '%'; pct.textContent = p + '%'; amt.textContent = money(s[d.k]);
          dec.disabled = locked || s[d.k] <= 0; inc.disabled = locked || l <= 0;
        });
        lockBtn.disabled = locked || l !== 0;
      }
      function lockIn() {
        locked = true; render(); lockBtn.style.display = 'none';
        const dist = Math.abs(s.needs - 1600) + Math.abs(s.wants - 960) + Math.abs(s.savings - 640);
        let pts = Math.max(20, 80 - Math.round(dist / 25));
        let event;
        if (s.needs < 1400) {
          pts -= 15;
          event = 'Rent alone is about $1,450. With only ' + money(s.needs) + ' for needs, bills bounce before the car even breaks.';
        }
        if (s.savings >= 600) { pts += 20; event = (event ? event + ' ' : '') + 'Your savings jar covers the $600 repair. No debt, no stress. This is exactly what an emergency fund is for.'; }
        else {
          const short = 600 - s.savings;
          event = (event ? event + ' ' : '') + `Savings came up ${money(short)} short, so that goes on a credit card at about 20% interest. It will follow you into next month.`;
        }
        const verdict = s.wants > s.needs ? 'Fun month, shaky foundation. Needs come first.' : s.savings >= 640 ? 'Solid split. You paid yourself first.' : s.savings >= 600 ? 'Covered, just barely. A little more saving builds a real cushion.' : 'Bills are covered, but the surprise hurt. Try saving a bit more.';
        pts = Math.max(10, Math.min(100, pts));
        api.setScore(pts / 100);
        result.replaceChildren(
          h('div', { class: 'event', style: s.savings >= 600 ? { borderColor: 'var(--green)', background: 'var(--green-soft)' } : {} }, h('span', { class: 'eyebrow', style: { color: s.savings >= 600 ? 'var(--green)' : 'var(--orange)' } }, 'Surprise event'),
            h('h2', { style: { margin: '4px 0 8px' } }, 'Your car needs a $600 repair.'), h('p', {}, event)),
          h('div', { class: 'card', style: { padding: '16px 18px' } },
            h('span', { class: 'eyebrow' }, `Round score · ${pts} / 100`), h('h2', { style: { fontSize: '19px', margin: '4px 0' } }, verdict),
            h('div', { class: 'row', style: { justifyContent: 'space-between' } },
              h('span', { class: 'muted', style: { fontSize: '14px' } }, `You split it ${Math.round(s.needs / 32)} / ${Math.round(s.wants / 32)} / ${Math.round(s.savings / 32)}. Press Finish to bank your XP, or replay for a better score.`),
              h('button', { class: 'btn ghost small', type: 'button', onclick: () => { s.needs = s.wants = s.savings = 0; locked = false; lockBtn.style.display = ''; result.replaceChildren(); api.gate('Assign every dollar and lock it in'); render(); } }, 'Play again'))));
        api.open();
      }
      render();
      return [h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('h2', {}, 'Split the Paycheque'), h('span', { class: 'muted', style: { fontSize: '14px' } }, '$100 per tap')),
        h('div', { class: 'leftbar' }, h('strong', { style: { width: '110px', fontSize: '14px' } }, 'Left to assign'), h('div', { class: 'bar', style: { flex: 1, height: '12px' } }, leftFill), leftAmt),
        h('div', { class: 'buckets' }, ui.map((u) => u.card)),
        h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('span', { class: 'muted', style: { fontSize: '13px' } }, 'Tip: 50/30/20 of $3,200 is $1,600 / $960 / $640.'), lockBtn),
        result];
    },
  ],
};

// ---------------------------------------------------------------------------
// 1.1.7 Boss quiz
// ---------------------------------------------------------------------------
const QUIZ = [
  { q: 'Your offer letter says $60,000 a year. Which number should you build a budget on?', options: ['$60,000 ÷ 12 = $5,000 a month', 'Your net pay, after CPP, EI and tax', 'Whatever your bank balance is today'], answer: 1, explain: 'Budget with what actually arrives: net pay.' },
  { q: 'Which deduction builds a government pension for you?', options: ['EI', 'CPP', 'Income tax'], answer: 1, explain: 'CPP is the Canada Pension Plan. EI insures your job; income tax funds government.' },
  { q: 'Home insurance billed once a year is which kind of expense?', options: ['Fixed', 'Variable', 'Irregular'], answer: 2, explain: 'Irregular: predictable, but not monthly. Save for it monthly with a sinking fund.' },
  { q: 'Assets $40,000, liabilities $55,000. Net worth?', options: ['$95,000', '−$15,000', '$15,000'], answer: 1, explain: '40,000 − 55,000 = −15,000. Common for new grads with student loans, and fixable.' },
  { q: 'Income $3,500/month, spending $3,800/month. What happens over a year?', options: ['About $3,600 of debt builds up', 'Nothing, as long as you have a credit card', 'You save $300 a month'], answer: 0, explain: '−$300 × 12 = −$3,600, usually on a card charging around 20%.' },
  { q: 'What inflation rate does the Bank of Canada aim for?', options: ['0%', 'About 2%', 'About 6%'], answer: 1, explain: '2% is the target midpoint. Zero sounds nice but tends to come with a weak economy.' },
  { q: 'Cash earning 1% while inflation is 3%. Real return?', options: ['+4%', '+1%', 'About −2%'], answer: 2, explain: 'Real ≈ nominal − inflation = 1% − 3% = −2%. The balance grows; its buying power shrinks.' },
  { q: 'Under 50/30/20, how much of a $3,200 paycheque goes to savings and debt?', options: ['$320', '$640', '$960'], answer: 1, explain: '20% of $3,200 = $640.' },
];
const boss = {
  id: '1.1.7', title: 'Boss quiz: Cash Flow Rookie', kind: 'boss',
  format: '8 questions · 6 to pass', level: 'Beginner', minutes: 5, xp: 60, pass: 0.75, questions: QUIZ.length,
  takeaway: 'Module 1.1 complete. You can read a pay stub, sort your costs, score your net worth and spot inflation. Next up: budgeting systems.',
  steps: [
    () => [...intro('Boss quiz', 'Cash Flow Rookie',
      'Eight questions covering the whole module. Get 6 right to earn the badge. XP scales with your score, and you can retry to beat it.'),
      h('div', { class: 'badge-medal', style: { alignSelf: 'center' } }, 'Cash Flow Rookie')],
    ...QUIZ.map((item, n) => (api) => {
      api.gate('Answer to continue');
      const tally = (api._tally ||= new Array(QUIZ.length).fill(false));
      return [h('span', { class: 'eyebrow' }, `Question ${n + 1} of ${QUIZ.length}`),
        question(item, (ok) => { tally[n] = ok; api.setScore(tally.filter(Boolean).length / QUIZ.length); api.open(); })];
    }),
  ],
};

export const lessons = [pipes, paystub, sortGame, netWorth, inflation, splitGame, boss];
