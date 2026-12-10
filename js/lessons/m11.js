// Module 1.1 · Where money goes
// Each lesson is a list of steps. A step is a function (api) => Node.
//   api.gate(msg) disables "Next" until api.open() is called.
//   api.setScore(0..1) scales the XP earned (games and quizzes).
//   api.ctx = { id, step, title } says where we are (used by the word bank).
// Writing style: short, casual, plain words. Gamer analogies welcome.
import { h, money, analogy, question, toast } from '../ui.js';
import { wordBank } from '../tools.js';
import * as store from '../store.js';

function award(id, name) {
  if (store.earn(id)) toast('Badge unlocked: ' + name);
}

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
const B = (t) => h('strong', {}, t);
const tldr = (t) => h('p', { class: 'tldr' }, 'TL;DR: ' + t);

// ---------------------------------------------------------------------------
// 1.1.1 The three pipes
// ---------------------------------------------------------------------------
const pipes = {
  id: '1.1.1', title: 'Income, expenses, savings: the three pipes', kind: 'lesson',
  format: 'Animated water tank', level: 'Beginner', minutes: 4, xp: 30,
  takeaway: 'Saving isn’t whatever’s left by accident. It’s a pipe you open on purpose.',
  steps: [
    (api) => {
      const t = tank(); t.set({ income: 3200, spend: 2700 });
      return [...intro('Quest 1', 'Your money is basically plumbing',
        ['Every dollar does one of three things: it ', B('comes in'), ', it ', B('goes out'), ', or it ', B('gets saved'), '. That’s the whole game.']),
      h('div', { class: 'two-col' }, t.el,
        h('ul', { class: 'keypoints' },
          h('li', {}, B('Income'), ' = money in. Paycheque, side gigs, interest.'),
          h('li', {}, B('Expenses'), ' = money out. Rent, food, that Valorant skin.'),
          h('li', {}, B('Savings'), ' = money you park for future you.'))),
      analogy('It’s like gold in League.', 'Income is your farm. Expenses are shop trips. Savings is gold you hold for the big item. Blow every coin the second you back, and you never get the big item.'),
      wordBank(api, [
        ['Income', 'Money coming in: pay, side gigs, interest.'],
        ['Expenses', 'Money going out: bills, food, fun.'],
        ['Savings', 'Money you keep for later instead of spending.'],
        ['Cash flow', 'Income minus expenses. Positive = you keep some. Negative = you’re leaking.'],
      ])];
    },
    (api) => {
      const t = tank();
      let income = 3200, spend = 3000;
      const leftEl = h('div', { class: 'big-num' });
      const note = h('p', { class: 'muted' });
      let triedNeg = false, triedPos = false;
      api.gate('Make spending win, then make income win');
      const update = () => {
        const left = income - spend;
        t.set({ income, spend });
        leftEl.textContent = (left >= 0 ? '+' : '') + money(left) + ' / month';
        leftEl.style.color = left >= 0 ? 'var(--green)' : 'var(--orange)';
        note.textContent = left > 0 ? `Nice. Future you gets about ${money(left * 12)} this year.` : left === 0 ? 'Break-even. Nothing saved, nothing borrowed.' : `Uh oh. That’s ${money(-left * 12)} of debt in a year, usually on a credit card charging about 20%.`;
        if (left < 0) triedNeg = true;
        if (left > 300) triedPos = true;
        if (triedNeg && triedPos) api.open();
      };
      update();
      return [h('span', { class: 'eyebrow' }, 'Try it'), h('h2', {}, 'Mess with the pipes'),
        h('p', { class: 'lead' }, 'Drag the sliders. First make spending bigger than income. Then flip it and watch the green tank fill.'),
        h('div', { class: 'two-col' }, t.el, h('div', { class: 'stack' },
          slider({ label: 'Money in (per month)', min: 1500, max: 6000, step: 100, value: income, oninput: (v) => { income = v; update(); } }),
          slider({ label: 'Money out (per month)', min: 1000, max: 6000, step: 100, value: spend, oninput: (v) => { spend = v; update(); } }),
          h('div', {}, h('span', { class: 'eyebrow' }, 'Left over'), leftEl), note))];
    },
    (api) => {
      api.gate('Answer to continue');
      return question({
        q: 'Sam makes $4,500 a month and spends $4,700. Alex makes $3,000 and spends $2,600. Who’s actually winning?',
        options: ['Sam. Bigger paycheque.', 'Alex. Money is left over every month.', 'Tie. They both have jobs.'],
        answer: 1,
        explain: 'Alex keeps $400 a month, about $4,800 a year. Sam is $200 short every month, so that goes on a card. Big income doesn’t matter if the drain is bigger.',
      }, () => api.open());
    },
  ],
};

// ---------------------------------------------------------------------------
// 1.1.2 Gross vs net pay
// ---------------------------------------------------------------------------
// Rough 2026 monthly numbers for a $48,000/yr salary in Alberta.
const STUB = { gross: 4000, net: 3200, lines: [
  { key: 'CPP', amt: 221, clue: 'About 5.95% of your pay. Goes toward your government pension when you retire.', color: '#7c3aed' },
  { key: 'EI', amt: 65, clue: 'About 1.63%. Insurance that pays you if you get laid off.', color: '#0f766e' },
  { key: 'Income tax', amt: 474, clue: 'Federal plus Alberta. The biggest bite, by far.', color: '#c2410c' },
  { key: 'Benefits', amt: 40, clue: 'Your share of the work health and dental plan.', color: '#a16207' },
] };
const paystub = {
  id: '1.1.2', title: 'Gross vs net pay: reading your pay stub', kind: 'lesson',
  format: 'Drag-the-labels game', level: 'Beginner', minutes: 5, xp: 30,
  takeaway: 'Gross is the number on your offer. Net is what hits your bank. Always plan with net.',
  steps: [
    (api) => [...intro('Quest 2', 'Why your paycheque looks smaller',
      ['Your job pays $48,000 a year. That’s $4,000 a month… but only about ', B('$3,200'), ' lands in your bank. Where did $800 go? It got taken before you ever saw it.']),
      analogy('Like selling stuff on Roblox.', 'When you sell an item, Roblox keeps a cut before the Robux reach you. Your paycheque works the same. CPP, EI and tax take their cut first.'),
      h('ul', { class: 'keypoints' },
        h('li', {}, B('Gross pay'), ' = the full amount, before anything comes off.'),
        h('li', {}, B('Deductions'), ' = the cuts your employer takes and sends off for you.'),
        h('li', {}, B('Net pay'), ' = what actually shows up. Also called take-home pay.')),
      wordBank(api, [
        ['Gross pay', 'Your pay before anything is taken off.'],
        ['Net pay', 'What actually lands in your bank. Take-home pay.'],
        ['Deduction', 'Money taken off your pay before you get it.'],
        ['CPP', 'Canada Pension Plan. You chip in now, you get a pension later.'],
        ['EI', 'Employment Insurance. Pays you for a while if you lose your job.'],
      ])],
    (api) => {
      api.gate('Place all 4 labels to continue');
      let mistakes = 0, picked = null;
      const placed = {};
      const status = h('p', { class: 'muted' });
      const slots = {};
      const chips = STUB.lines.map((l) => l.key).sort().map((k) => h('button', { class: 'chip', type: 'button', 'data-k': k }, k));

      function drop(k, lineKey) {
        if (placed[lineKey]) return;
        const slot = slots[lineKey];
        if (k === lineKey) {
          placed[lineKey] = true;
          slot.textContent = k; slot.className = 'slot right'; slot.disabled = true;
          chips.find((c) => c.dataset.k === k).classList.add('used');
          if (Object.keys(placed).length === STUB.lines.length) {
            status.textContent = mistakes ? `Done! ${mistakes} wrong drop${mistakes > 1 ? 's' : ''}, but you got there.` : 'Perfect. No mistakes!';
            api.open();
          }
        } else {
          mistakes++; slot.className = 'slot wrong'; slot.textContent = 'Not ' + k;
          setTimeout(() => { if (!placed[lineKey]) { slot.className = 'slot'; slot.textContent = 'Drop here'; } }, 800);
        }
        picked = null; chips.forEach((c) => c.classList.remove('picked'));
      }

      // Drag with mouse or finger. A plain tap selects the label instead, then tap a box.
      chips.forEach((chip) => {
        chip.addEventListener('pointerdown', (e) => {
          if (chip.classList.contains('used')) return;
          const sx = e.clientX, sy = e.clientY;
          let ghost = null, over = null;
          const move = (ev) => {
            if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
            if (!ghost) { ghost = chip.cloneNode(true); ghost.classList.add('ghost-chip'); document.body.append(ghost); chip.classList.add('dragging'); }
            ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
            const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.slot');
            if (over && over !== el) over.classList.remove('hover');
            over = el && !el.disabled ? el : null;
            over && over.classList.add('hover');
          };
          const up = () => {
            removeEventListener('pointermove', move); removeEventListener('pointerup', up);
            if (ghost) {
              ghost.remove(); chip.classList.remove('dragging');
              if (over) { over.classList.remove('hover'); drop(chip.dataset.k, over.dataset.line); }
            } else {
              picked = chip.dataset.k;
              chips.forEach((c) => c.classList.toggle('picked', c === chip));
            }
          };
          addEventListener('pointermove', move); addEventListener('pointerup', up);
        });
      });

      const rows = STUB.lines.map((l) => {
        const slot = h('button', { class: 'slot', type: 'button', 'data-line': l.key, 'aria-label': `Box for the ${money(l.amt)} line`, onclick: () => picked && drop(picked, l.key) }, 'Drop here');
        slots[l.key] = slot;
        return h('div', { class: 'stub-line' }, h('span', { class: 'clue' }, l.clue), slot, h('span', { class: 'amt' }, '−' + money(l.amt)));
      });
      return [h('span', { class: 'eyebrow' }, 'Mini-game'), h('h2', {}, 'Label the pay stub'),
        h('div', { class: 'how-to' }, h('span', { class: 'hand', 'aria-hidden': 'true' }, '☝'), h('span', {}, h('strong', {}, 'Drag'), ' each label into the box it matches. Read the hint on each line. (Or tap a label, then tap a box.)')),
        h('div', { class: 'chips' }, chips),
        h('div', { class: 'stub' },
          h('div', { class: 'stub-head' }, h('span', {}, 'Acme Corp · Pay statement'), h('span', {}, 'Monthly · Alberta')),
          h('div', { class: 'stub-line gross' }, h('span', {}, 'Gross pay'), h('span'), h('span', { class: 'amt' }, money(STUB.gross))),
          rows,
          h('div', { class: 'stub-line total' }, h('span', {}, 'Net pay (what you get)'), h('span'), h('span', { class: 'amt' }, money(STUB.net)))),
        status,
        h('p', { class: 'muted', style: { fontSize: '13px' } }, 'Rounded 2026 estimates. Real stubs vary with your benefits and tax credits.')];
    },
    (api) => {
      api.gate('Pop every slice off the stack');
      // Each block's height is readable, not to scale: small slices still get room for their label.
      const order = [...STUB.lines].reverse(); // top of stack first
      const blocks = {};
      const H = (v) => Math.max(34, Math.round(v / 4000 * 300));
      const net = h('div', { class: 'blk', style: { background: 'var(--green)', height: H(STUB.net) + 'px' } }, h('span', {}, 'Net pay'), h('span', {}, money(STUB.net)));
      const stackEl = h('div', { class: 'money-stack' }, net,
        STUB.lines.map((l) => (blocks[l.key] = h('div', { class: 'blk', style: { background: l.color, height: H(l.amt) + 'px' } }, h('span', {}, l.key), h('span', {}, '−' + money(l.amt))))));
      const pile = h('div', { class: 'pile' });
      const left = h('div', { class: 'big-num' }, money(STUB.gross));
      const code = h('div', { class: 'code' }, 'stack = [net, CPP, EI, tax, benefits]');
      let i = 0, remaining = STUB.gross;
      const popBtn = h('button', { class: 'btn', type: 'button', onclick: () => {
        const l = order[i++];
        blocks[l.key].classList.add('popped');
        setTimeout(() => { blocks[l.key].remove(); }, 450);
        pile.append(h('div', { class: 'blk', style: { background: l.color, height: '34px' } }, h('span', {}, l.key), h('span', {}, money(l.amt) + ' · ' + (l.amt / STUB.gross * 100).toFixed(1) + '%')));
        remaining -= l.amt;
        left.textContent = money(remaining);
        code.textContent = `pop() → ${l.key} (${money(l.amt)})`;
        if (i === order.length) {
          popBtn.disabled = true; popBtn.textContent = 'Stack empty';
          code.textContent = 'return net  // $3,200 is what you actually get';
          api.open();
        }
      } }, 'pop() the top slice');
      return [h('span', { class: 'eyebrow' }, 'Visual'), h('h2', {}, 'Your paycheque is a stack'),
        h('p', { class: 'lead' }, ['Think of it like a stack in code. Your ', B('$4,000'), ' comes in with slices piled on top. Pop them off one by one and see what’s left at the bottom.']),
        h('div', { class: 'stack-wrap' },
          h('div', { class: 'stack' }, h('span', { class: 'eyebrow' }, 'Still yours'), left, stackEl),
          h('div', { class: 'stack' }, popBtn, code, h('span', { class: 'eyebrow' }, 'Taken off'), pile)),
        h('p', { class: 'muted', style: { fontSize: '13px' } }, 'Block heights are stretched so small slices are readable. Percent shows the real size.'),
        analogy('Not all of it is gone for good.', 'CPP comes back as a pension. EI pays you if you get laid off. And if too much tax was taken, you get a refund in the spring. Branch 4 covers that.')];
    },
  ],
};

// ---------------------------------------------------------------------------
// 1.1.3 Fixed vs variable vs irregular
// ---------------------------------------------------------------------------
const EXPENSES = [
  { what: 'Rent: $1,450', a: 'fixed', why: 'Same amount every month. Your lease locks it in.' },
  { what: 'Groceries', a: 'variable', why: 'You buy them every month, but the total changes.' },
  { what: 'Car insurance: $1,300 once a year', a: 'irregular', why: 'Only once a year, which is why it sneaks up on people.' },
  { what: 'Phone plan: $55', a: 'fixed', why: 'Same price every month. Your contract sets it.' },
  { what: 'Gas for the car', a: 'variable', why: 'Every month, but it depends how much you drive and gas prices.' },
  { what: 'Christmas gifts', a: 'irregular', why: 'Happens every year in December, yet it still wrecks budgets.' },
  { what: 'Eating out', a: 'variable', why: 'Happens a lot, and how much is up to you.' },
  { what: 'Netflix', a: 'fixed', why: 'Same charge every month until you cancel.' },
  { what: 'Winter tires', a: 'irregular', why: 'Every few years. In Edmonton, not optional.' },
  { what: 'Power and heat', a: 'variable', why: 'Every month, but January in Alberta costs way more than July.' },
];
const BINS = [
  { k: 'fixed', name: 'Fixed', hint: 'Same amount every month', color: '#2563eb', hl: '#eef3fe' },
  { k: 'variable', name: 'Variable', hint: 'Monthly, but the amount changes', color: '#c2410c', hl: '#fdf1ea' },
  { k: 'irregular', name: 'Irregular', hint: 'Only a few times a year', color: '#7c3aed', hl: '#f4effe' },
];
const binStyle = (b) => ({ borderColor: b.color, color: b.color, '--hl': b.hl });
const sortGame = {
  id: '1.1.3', title: 'Fixed, variable, irregular: sort the expenses', kind: 'game',
  format: 'Sort-the-expense game', level: 'Beginner', minutes: 4, xp: 30,
  takeaway: 'Fixed is easy to plan. Variable is where you can cut. Irregular will ambush you unless you save a bit for it each month.',
  steps: [
    (api) => [...intro('Quest 3', 'Not all bills act the same',
      'Bills come in three types. Knowing which is which tells you where you can cut back, and what’s going to jump you later.'),
      h('div', { class: 'bins' }, BINS.map((b) => h('div', { class: 'bin', style: binStyle(b) }, h('strong', {}, b.name), h('small', {}, b.hint)))),
      analogy('Think of them like abilities.', 'Fixed is a passive: always on, same cost. Variable is a spell you spam: the cost depends on how much you use it. Irregular is the enemy’s ult: rare, huge, and it wipes you if you forgot it was coming.'),
      wordBank(api, [
        ['Fixed expense', 'A bill that’s the same every month, like rent.'],
        ['Variable expense', 'A monthly cost that changes, like groceries.'],
        ['Irregular expense', 'A cost that only shows up a few times a year, like car insurance.'],
      ])],
    (api) => {
      api.gate('Sort all 10 cards');
      const deck = [...EXPENSES].sort(() => Math.random() - 0.5);
      let i = 0, right = 0, choice = null, answered = false;
      const cardBox = h('div', { style: { display: 'flex', justifyContent: 'center', minHeight: '120px' } });
      const fb = h('div', { style: { minHeight: '56px' } });
      const prog = h('span', { class: 'pill' });
      const hist = h('div', { class: 'history', 'aria-label': 'Your answers so far' });
      const action = h('button', { class: 'btn', type: 'button', disabled: true, onclick: () => (answered ? nextCard() : confirm()) }, 'Pick a box');
      const binEls = BINS.map((b) => h('button', { class: 'bin', type: 'button', style: binStyle(b), onclick: () => select(b.k) },
        h('strong', {}, b.name), h('small', {}, b.hint)));
      function select(k) {
        if (answered) return;
        choice = k;
        binEls.forEach((el, j) => el.classList.toggle('sel', BINS[j].k === k));
        action.disabled = false; action.textContent = 'Lock it in';
      }
      function confirm() {
        const card = deck[i];
        const ok = card.a === choice;
        if (ok) right++;
        answered = true;
        binEls.forEach((el, j) => { el.disabled = true; if (BINS[j].k === card.a) el.classList.add('correct'); });
        fb.replaceChildren(h('div', { class: 'feedback ' + (ok ? 'good' : 'bad') }, h('strong', {}, ok ? 'Yep! ' : `Nope, it’s ${card.a}. `), card.why));
        hist.prepend(h('div', { class: 'hist-item ' + (ok ? 'ok' : 'no') }, h('span', { class: 'mark' }, ok ? '✓' : '✗'), h('span', {}, card.what + ' → ' + card.a)));
        action.textContent = i === deck.length - 1 ? 'See results' : 'Next card →';
        prog.textContent = `${i + 1} / ${deck.length} · ${right} right`;
        action.focus();
      }
      function nextCard() { i++; show(); }
      function show() {
        answered = false; choice = null; fb.replaceChildren();
        binEls.forEach((el) => { el.disabled = false; el.classList.remove('sel', 'correct'); });
        prog.textContent = `${Math.min(i + 1, deck.length)} / ${deck.length} · ${right} right`;
        if (i >= deck.length) {
          cardBox.replaceChildren(h('div', { class: 'sort-card' }, h('div', { class: 'what' }, `${right} / ${deck.length} right`),
            h('p', { class: 'muted' }, right === deck.length ? 'Clean sweep. Badge time.' : right >= 8 ? 'Sharp eye.' : 'Irregular costs trip up almost everyone at first.')));
          binEls.forEach((b) => (b.disabled = true));
          action.style.display = 'none';
          api.setScore(Math.max(0.4, right / deck.length));
          if (right === deck.length) award('sharp-sorter', 'Sharp Sorter');
          api.open();
          return;
        }
        action.disabled = true; action.textContent = 'Pick a box';
        cardBox.replaceChildren(h('div', { class: 'sort-card' }, h('span', { class: 'eyebrow' }, 'Which type?'), h('div', { class: 'what' }, deck[i].what)));
      }
      show();
      return [h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('h2', {}, 'Sort the expenses'), prog),
        h('p', { class: 'muted' }, 'Tap a box, then lock it in. You can change your pick until you lock it.'),
        cardBox, h('div', { class: 'bins' }, binEls),
        h('div', { class: 'row', style: { justifyContent: 'flex-end' } }, action), fb,
        h('div', { class: 'stack', style: { gap: '6px' } }, h('span', { class: 'eyebrow' }, 'Your answers'), hist)];
    },
    (api) => [h('span', { class: 'eyebrow' }, 'Pro move'), h('h2', {}, 'Turn irregular into fixed'),
      h('p', { class: 'lead' }, ['Car insurance is $1,300 a year. Instead of getting hit all at once, put ', B('$108 a month'), ' ($1,300 ÷ 12) into its own bucket. When the bill shows up, the money’s already there.']),
      h('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-end', height: '150px' } },
        Array.from({ length: 12 }, (_, m) => h('div', { style: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', height: '100%', justifyContent: 'flex-end' } },
          h('div', { style: { width: '100%', height: ((m + 1) / 12 * 100) + '%', background: m === 11 ? '#15803d' : '#bbf7d0', borderRadius: '5px 5px 0 0', animation: `rise .4s ${m * 60}ms both` } }),
          h('small', { class: 'muted', style: { fontSize: '11px' } }, 'JFMAMJJASOND'[m])))),
      analogy('Like saving up for a battle pass.', 'You know it drops every season, so you set aside a bit each week instead of panicking on launch day.'),
      wordBank(api, [['Sinking fund', 'Money you save a little at a time for a cost you know is coming.']])],
  ],
};

// ---------------------------------------------------------------------------
// 1.1.4 Net worth
// ---------------------------------------------------------------------------
const ITEMS = [
  { n: 'Chequing account', v: 2400, t: 'asset' },
  { n: 'TFSA on Wealthsimple', v: 7500, t: 'asset' },
  { n: 'Car (what it would sell for)', v: 14000, t: 'asset' },
  { n: 'Gaming PC and laptop', v: 1800, t: 'asset' },
  { n: 'Student loan', v: -16000, t: 'debt' },
  { n: 'Car loan', v: -9500, t: 'debt' },
  { n: 'Credit card balance', v: -1300, t: 'debt' },
];
const netWorth = {
  id: '1.1.4', title: 'Net worth: your personal scoreboard', kind: 'lesson',
  format: 'Live net-worth scale', level: 'Beginner', minutes: 5, xp: 30,
  takeaway: 'Net worth = what you own minus what you owe. Salary is how fast you farm. Net worth is what you’ve actually got.',
  steps: [
    (api) => [...intro('Quest 4', 'The one number that matters',
      ['Your paycheque shows how fast money comes in. ', B('Net worth'), ' shows where you actually stand. It’s everything you own, minus everything you owe.']),
      h('div', { class: 'big-num', style: { textAlign: 'center', fontSize: '28px' } },
        h('span', { style: { color: 'var(--green)' } }, 'Own'), ' − ', h('span', { style: { color: 'var(--orange)' } }, 'Owe'), ' = Net worth'),
      analogy('Like checking your whole account value.', 'Add up every item and currency in your inventory. Then subtract what you owe other players. A big salary is just fast farming. Net worth is the real score. Someone earning $150k with $300k of loans can be behind someone earning $45k with no debt.'),
      wordBank(api, [
        ['Asset', 'Something you own that’s worth money: cash, investments, a car.'],
        ['Liability', 'Money you owe: loans, credit card balances.'],
        ['Net worth', 'Assets minus liabilities. Your money scoreboard.'],
        ['Depreciation', 'When something loses value over time, like a car.'],
      ])],
    (api) => {
      api.gate('Tap every item to see the full picture');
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
      return [h('span', { class: 'eyebrow' }, 'Try it'), h('h2', {}, 'Meet Jordan, 27, from Edmonton'),
        h('p', { class: 'lead' }, 'Tap everything Jordan owns and owes. Watch the bars move.'),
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
        q: 'Jordan buys a $30,000 car with a $30,000 loan. What happens to Jordan’s net worth?',
        options: ['Goes up $30k. New stuff!', 'Goes down $30k. New debt!', 'Barely changes at first, then slowly drops as the car loses value'],
        answer: 2,
        explain: 'Day one: +$30k car and −$30k loan cancel out. But a new car can lose 15–20% of its value in the first year, while the loan shrinks slowly. So the score quietly slides.',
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
  takeaway: 'Cash just sitting there loses about 2% a year. That’s why savings should earn interest, and long-term money should be invested.',
  steps: [
    (api) => [...intro('Quest 5', 'The slow drain',
      ['Prices go up a little every year. That’s ', B('inflation'), '. Canada tracks it with the ', B('CPI'), ' (basically the price of a big shopping basket). The Bank of Canada tries to keep it around ', B('2% a year'), '.']),
      analogy('It’s damage over time.', 'One tick of 2% doesn’t hurt. But let it tick for 20 years and your $100 only buys about $67 worth of stuff.'),
      h('ul', { class: 'keypoints' },
        h('li', {}, B('2%'), ' = the target. Normal.'),
        h('li', {}, B('6.8%'), ' = 2022 in Canada. Highest in about 40 years. Groceries felt it.'),
        h('li', {}, B('The fix'), ' = put your money somewhere it grows faster than prices.')),
      wordBank(api, [
        ['Inflation', 'Prices rising over time, so each dollar buys less.'],
        ['CPI', 'Consumer Price Index. Tracks the price of a typical shopping basket.'],
        ['Buying power', 'How much stuff your money can actually buy.'],
      ])],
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
        caption.textContent = years ? `A basket that costs $100 today costs about ${money(priceThen)} in ${years} years. Your $100 only covers ${Math.round(power)}% of it.` : 'Today, $100 buys the whole basket.';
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
      return h('div', { class: 'stack' }, question({
        q: 'Your savings account pays 1.5% and inflation is 2.5%. What’s really happening?',
        options: ['You’re up 1.5% a year', 'You’re losing about 1% of buying power a year', 'You’re safe. The balance never goes down.'],
        answer: 1,
        explain: 'The number in your account goes up, but prices go up faster. What counts is the real return: 1.5% − 2.5% ≈ −1%. Module 1.3 shows where to park cash so it keeps up.',
      }, () => api.open()), wordBank(api, [['Real return', 'Your return after subtracting inflation. The one that actually matters.']]));
    },
  ],
};

// ---------------------------------------------------------------------------
// 1.1.6 Split the Paycheque (game)
// ---------------------------------------------------------------------------
const PAY = 3200;
const TARGET = { needs: 1600, wants: 960, savings: 640 };
const splitGame = {
  id: '1.1.6', title: 'Payday challenge: Split the Paycheque', kind: 'game',
  format: 'Budget game + surprise event', level: 'Beginner', minutes: 5, xp: 50,
  takeaway: 'Give every dollar a job before you spend it, and make sure some of them have the job “emergency.” Surprises only hurt when nothing’s set aside.',
  steps: [
    (api) => [...intro('Quest 6 · Game', 'Payday! $3,200 just landed',
      'That’s the net pay from Quest 2. Split it into three jars. Once you lock it in, life is going to throw something at you.'),
      h('div', { class: 'bins' },
        h('div', { class: 'bin', style: binStyle(BINS[0]) }, h('strong', {}, 'Needs'), h('small', {}, 'Rent, groceries, transit, phone')),
        h('div', { class: 'bin', style: { borderColor: '#c2410c', color: '#c2410c', '--hl': '#fdf1ea' } }, h('strong', {}, 'Wants'), h('small', {}, 'Eating out, games, trips')),
        h('div', { class: 'bin', style: { borderColor: '#15803d', color: '#15803d', '--hl': '#ecf8f0' } }, h('strong', {}, 'Savings + debt'), h('small', {}, 'Emergency fund, TFSA, paying off cards'))),
      analogy('The 50/30/20 rule is a solid starting build.', 'Half to needs, 30% to wants, 20% to savings. It’s a guideline, not a law. Your score rewards a smart split and being ready for surprises.'),
      wordBank(api, [
        ['50/30/20 rule', '50% needs, 30% wants, 20% savings and debt. A simple starter budget.'],
        ['Emergency fund', 'Cash set aside for surprises like car repairs or losing your job.'],
      ])],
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
      const left = () => PAY - s.needs - s.wants - s.savings;
      const change = (k, d) => { if (locked) return; s[k] = Math.max(0, Math.min(s[k] + d, s[k] + left())); render(); };
      const ui = defs.map((d) => {
        const fill = h('div', { class: 'jar-fill', style: { background: d.color, height: '0%' } });
        const pct = h('span', { class: 'jar-pct' }, '0%');
        const amt = h('span', { class: 'amt' }, '$0');
        const btn = (delta) => h('button', { type: 'button', 'aria-label': `${delta > 0 ? 'Add' : 'Remove'} ${money(Math.abs(delta))} ${delta > 0 ? 'to' : 'from'} ${d.name}`, onclick: () => change(d.k, delta) }, (delta > 0 ? '+' : '−') + Math.abs(delta));
        const btns = [btn(-100), btn(-10), btn(10), btn(100)];
        const card = h('div', { class: 'card bucket' },
          h('div', {}, h('strong', { style: { fontSize: '17px', color: d.color } }, d.name), h('div', { class: 'muted', style: { fontSize: '12px' } }, d.hint)),
          h('div', { class: 'jar' }, fill, pct), h('div', { class: 'amt-row' }, amt), h('div', { class: 'stepper4' }, btns));
        return { d, fill, pct, amt, btns, card };
      });
      function render() {
        const l = left();
        leftFill.style.width = (l / PAY * 100) + '%';
        leftAmt.textContent = money(l);
        ui.forEach(({ d, fill, pct, amt, btns }) => {
          const p = s[d.k] / PAY * 100;
          fill.style.height = p + '%'; pct.textContent = (Math.round(p * 10) / 10) + '%'; amt.textContent = money(s[d.k]);
          btns[0].disabled = btns[1].disabled = locked || s[d.k] <= 0;
          btns[2].disabled = btns[3].disabled = locked || l <= 0;
        });
        lockBtn.disabled = locked || l !== 0;
        lockBtn.textContent = l === 0 ? 'Lock it in' : `${money(l)} left to assign`;
      }
      function lockIn() {
        locked = true; render(); lockBtn.style.display = 'none';
        const dist = Math.abs(s.needs - TARGET.needs) + Math.abs(s.wants - TARGET.wants) + Math.abs(s.savings - TARGET.savings);
        const perfect = dist === 0;
        let pts = perfect ? 80 : Math.max(20, 78 - Math.round(dist / 25));
        const parts = [];
        if (s.needs < 1400) { pts -= 15; parts.push(`Rent alone is about $1,450. With only ${money(s.needs)} for needs, bills bounce before the car even breaks.`); }
        const covered = s.savings >= 600;
        if (covered) { pts += 20; parts.push('Your savings jar covers the $600 repair. No debt, no stress. That’s exactly what an emergency fund is for.'); }
        else parts.push(`Savings came up ${money(600 - s.savings)} short, so that goes on a credit card at about 20% interest. It follows you into next month.`);
        const verdict = perfect ? 'Perfect 50/30/20. Textbook.' : s.wants > s.needs ? 'Fun month, shaky base. Needs come first.' : s.savings >= 640 ? 'Solid split. You paid yourself first.' : covered ? 'Covered, barely. A bit more saving = a real cushion.' : 'Bills are paid, but the surprise hurt. Try saving a bit more.';
        pts = Math.max(10, Math.min(100, pts));
        api.setScore(pts / 100);
        if (covered) award('rainy-day', 'Rainy Day Ready');
        if (perfect) award('perfect-split', 'Perfect Split');
        result.replaceChildren(
          h('div', { class: 'event', style: covered ? { borderColor: 'var(--green)', background: 'var(--green-soft)' } : {} },
            h('span', { class: 'eyebrow', style: { color: covered ? 'var(--green)' : 'var(--orange)' } }, 'Surprise!'),
            h('h2', { style: { margin: '4px 0 8px' } }, 'Your car needs a $600 repair.'), h('p', {}, parts.join(' '))),
          h('div', { class: 'card', style: { padding: '16px 18px' } },
            h('span', { class: 'eyebrow' }, `Round score · ${pts} / 100`), h('h2', { style: { fontSize: '19px', margin: '4px 0' } }, verdict),
            h('div', { class: 'row', style: { justifyContent: 'space-between' } },
              h('span', { class: 'muted', style: { fontSize: '14px' } }, `Your split: ${Math.round(s.needs / 32)} / ${Math.round(s.wants / 32)} / ${Math.round(s.savings / 32)}. Hit Finish to bank your XP, or replay for a better score.`),
              h('button', { class: 'btn ghost small', type: 'button', onclick: () => { s.needs = s.wants = s.savings = 0; locked = false; lockBtn.style.display = ''; result.replaceChildren(); api.gate('Assign every dollar and lock it in'); render(); } }, 'Play again'))));
        api.open();
      }
      render();
      return [h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('h2', {}, 'Split the Paycheque'), h('span', { class: 'muted', style: { fontSize: '14px' } }, 'Use ±10 for fine-tuning')),
        h('div', { class: 'leftbar' }, h('strong', { style: { width: '110px', fontSize: '14px' } }, 'Left to assign'), h('div', { class: 'bar', style: { flex: 1, height: '12px' } }, leftFill), leftAmt),
        h('div', { class: 'buckets' }, ui.map((u) => u.card)),
        h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('span', { class: 'muted', style: { fontSize: '13px' } }, 'Hint: 50/30/20 of $3,200 = $1,600 / $960 / $640. Calculator is in the top bar.'), lockBtn),
        result];
    },
  ],
};

// ---------------------------------------------------------------------------
// 1.1.7 Boss quiz: new people, new numbers
// ---------------------------------------------------------------------------
const QUIZ = [
  { q: 'Priya just started a $62,000/year job in Calgary. Her first monthly deposit is $3,940. She’s looking at a $1,700 apartment. Which number should she budget with?',
    options: ['$5,167 ($62,000 ÷ 12)', '$3,940, her actual deposit', '$62,000, her salary'], answer: 1,
    explain: '$5,167 is gross. About $1,200 a month never reaches her. Rent of $1,700 is 33% of gross but 43% of what she actually gets. Big difference when the bills hit.' },
  { q: 'Marcus checks his pay stub: CPP $268, EI $84, income tax $690. Which one is money he’ll actually get back later, as a pension?',
    options: ['EI', 'CPP', 'Income tax'], answer: 1,
    explain: 'CPP is like a savings account the government forces you to use. You get it back as a monthly pension when you retire. EI only pays if he loses his job. Tax pays for roads, hospitals, schools.' },
  { q: 'Which of these is an irregular expense?',
    options: ['Spotify, $13 every month', 'Your power bill, which changes every month', 'Your $65 Costco membership, renewed every September'], answer: 2,
    explain: 'Spotify is fixed. Power is variable. The Costco membership only hits once a year, so it’s irregular. Save about $5.42 a month for it and it never surprises you.' },
  { q: 'Tyler has $3,200 in chequing, $11,000 in his Wealthsimple TFSA, and a car worth $9,000. He owes $22,000 in student loans and $2,400 on a credit card. What’s his net worth?',
    options: ['$23,200', '−$1,200', '$1,200'], answer: 1,
    explain: 'Own: 3,200 + 11,000 + 9,000 = $23,200. Owe: 22,000 + 2,400 = $24,400. Net worth: 23,200 − 24,400 = −$1,200. Super common at the start of a career, and very fixable.' },
  { q: 'Jess takes home $2,900 a month. She spends $1,350 on rent, $500 on food, $60 on her phone, $450 on her car and $700 on fun. What’s her monthly cash flow?',
    options: ['+$160', '$0', '−$160'], answer: 2,
    explain: 'Spending: 1,350 + 500 + 60 + 450 + 700 = $3,060. Cash flow: 2,900 − 3,060 = −$160. That’s almost $2,000 of debt a year. Trimming fun to $540 fixes it.' },
  { q: 'A Tim Hortons combo cost $10 in 2016. If prices rise 3% a year for 8 years, about how much does it cost now?',
    options: ['$10.24', 'About $12.67', '$18.00'], answer: 1,
    explain: 'It compounds: $10 × 1.03 × 1.03 × … eight times = $10 × 1.03⁸ ≈ $12.67. The calculator can check: 10 × 1.03 × 1.03 … or just trust the snowball.' },
  { q: 'Your savings account pays 2.25% and inflation is 2.4%. What’s your real return?',
    options: ['+2.25%, nice', 'About −0.15%: basically treading water, slightly behind', '−2.4%, you lose it all to inflation'], answer: 1,
    explain: 'Real return ≈ 2.25% − 2.4% = −0.15%. Way better than cash in a drawer (−2.4%), but it’s not growing. That’s why long-term money gets invested (Branch 5).' },
  { q: 'Using 50/30/20, how much of a $4,150 paycheque goes to savings and debt?',
    options: ['$415', '$830', '$1,245'], answer: 1,
    explain: '20% of $4,150 = 0.20 × 4,150 = $830. ($415 is 10%, and $1,245 is the 30% wants slice.)' },
];
const boss = {
  id: '1.1.7', title: 'Boss quiz: Cash Flow Rookie', kind: 'boss',
  format: '8 questions · 6 to pass', level: 'Beginner', minutes: 6, xp: 60, pass: 0.75, questions: QUIZ.length,
  takeaway: 'Module 1.1 cleared. You can read a pay stub, sort your bills, score your net worth and spot inflation. Next up: budgeting systems.',
  steps: [
    () => [...intro('Boss quiz', 'Cash Flow Rookie',
      'Eight questions. New people, new numbers. Get 6 right for the badge, 8 for a secret one. The calculator and your dictionary are in the top bar. Use them!'),
      h('div', { class: 'pills', style: { justifyContent: 'center' } },
        h('span', { class: 'time-pill' }, '≈ 6 min'), h('span', { class: 'xp-pill' }, '+60 XP'), h('span', { class: 'step-pill' }, '6 / 8 to pass'))],
    ...QUIZ.map((item, n) => (api) => {
      api.gate('Answer to continue');
      const tally = (api._tally ||= new Array(QUIZ.length).fill(false));
      return [h('span', { class: 'eyebrow' }, `Question ${n + 1} of ${QUIZ.length}`),
        question(item, (ok) => { tally[n] = ok; api.setScore(tally.filter(Boolean).length / QUIZ.length); api.open(); })];
    }),
  ],
};

export const lessons = [pipes, paystub, sortGame, netWorth, inflation, splitGame, boss];
