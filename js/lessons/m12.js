// Module 1.2 · Budgeting systems
import { h, money, B, intro, analogy, wordBank, slider, sortStep, ask, bossQuiz, award, lineChart, legend } from './kit.js';

// ---------------------------------------------------------------------------
// 1.2.1 Pay yourself first
// ---------------------------------------------------------------------------
const payFirst = {
  id: '1.2.1', title: 'Pay yourself first', kind: 'lesson', format: 'Two-player race', level: 'Beginner', minutes: 4, xp: 30,
  takeaway: 'Save on payday, before you spend. Whatever’s “left over” at the end of the month is almost always zero.',
  steps: [
    (api) => [...intro('Quest 1', 'Save first, spend second',
      ['Most people save whatever’s left at the end of the month. Spoiler: nothing’s left. ', B('Paying yourself first'), ' means moving savings out the second your paycheque lands, then living on the rest.']),
      analogy('Like buying your core item on your first back.', 'If you wander the shop grabbing random stuff, you never afford the item that actually wins fights. Buy the important thing first, then spend the change.'),
      h('ul', { class: 'keypoints' },
        h('li', {}, 'Savings becomes a ', B('bill you pay yourself'), ', not an afterthought.'),
        h('li', {}, 'You can’t spend money that’s already moved out of chequing.'),
        h('li', {}, 'Even 5% is a start. You can level it up later.')),
      wordBank(api, [
        ['Pay yourself first', 'Move money to savings on payday, before spending anything.'],
        ['Lifestyle creep', 'When your spending rises every time your income does, so you never save more.'],
      ])],
    (api) => {
      api.gate('Run the race once');
      let rate = 0.1;
      // Leftover Larry's month-end leftovers: realistic, lumpy, often zero.
      const larryLeft = [120, 0, 40, 0, 210, 0, 0, 60, 0, 90, 0, 0];
      const chartBox = h('div');
      const result = h('p', { class: 'lead' });
      const run = () => {
        const fiona = [], larry = [];
        let f = 0, l = 0;
        for (let m = 0; m < 12; m++) { f += 3200 * rate; l += larryLeft[m]; fiona.push(f); larry.push(l); }
        const series = [{ values: [0, ...fiona], color: '#15803d', label: `Fiona (saves ${Math.round(rate * 100)}% on payday)` }, { values: [0, ...larry], color: '#c2410c', label: 'Larry (saves what’s left)' }];
        chartBox.replaceChildren(legend(series), lineChart(series, { xLabel: (i) => (i ? 'Month ' + i : 'Start') }));
        result.replaceChildren('After a year: Fiona has ', B(money(f)), ', Larry has ', B(money(l)), '. Same paycheque, same city. The only difference is when they saved.');
        api.open();
      };
      return [h('span', { class: 'eyebrow' }, 'Race'), h('h2', {}, 'Fiona vs Larry'),
        h('p', { class: 'lead' }, 'Both take home $3,200 a month. Fiona moves savings out on payday. Larry plans to save “whatever’s left.” Pick Fiona’s savings rate and run it.'),
        slider({ label: 'Fiona saves on payday', min: 0.05, max: 0.25, step: 0.01, value: rate, fmt: (v) => Math.round(v * 100) + '% (' + money(3200 * v) + ')', oninput: (v) => { rate = v; } }),
        h('button', { class: 'btn', type: 'button', onclick: run }, '▶ Run 12 months'), chartBox, result];
    },
    ask({
      q: 'Kai gets paid on the 15th and 30th. What’s the most “pay yourself first” move?',
      options: ['Transfer to savings on the 29th if there’s money left', 'Set an automatic transfer to savings on the 15th and 30th', 'Save the tax refund once a year'],
      answer: 1,
      explain: 'Same day as payday, automatic. The money’s gone before Kai can spend it, and he never has to remember.',
    }),
  ],
};

// ---------------------------------------------------------------------------
// 1.2.2 50/30/20 and variants
// ---------------------------------------------------------------------------
const VARIANTS = [
  { name: '50/30/20', n: 0.5, w: 0.3, s: 0.2, when: 'The classic. Works when rent is reasonable.' },
  { name: '60/20/20', n: 0.6, w: 0.2, s: 0.2, when: 'High rent? Cut wants, keep savings.' },
  { name: '70/20/10', n: 0.7, w: 0.2, s: 0.1, when: 'Tight month or just starting out. Still saving something.' },
];
const NEEDS_WANTS = [
  { what: 'Rent', a: 'need', why: 'A roof is about as “need” as it gets.' },
  { what: 'Groceries', a: 'need', why: 'Food you cook at home is a need.' },
  { what: 'Uber Eats on a Tuesday', a: 'want', why: 'Food is a need. Delivery fees and markup are the want part.' },
  { what: 'Basic phone plan', a: 'need', why: 'You need a phone for work and life. The basic plan is the need.' },
  { what: 'Upgrading to the newest iPhone', a: 'want', why: 'Your current phone works. The upgrade is a want.' },
  { what: 'ETS transit pass', a: 'need', why: 'Getting to work is a need.' },
  { what: 'Concert tickets', a: 'want', why: 'Fun, worth it sometimes, but a want.' },
  { what: 'Minimum credit card payment', a: 'need', why: 'Missing it means fees and credit damage. Minimums count as needs; extra payments go in savings + debt.' },
  { what: 'Tenant insurance', a: 'need', why: 'Cheap, often required by your lease, and it saves you if there’s a fire or flood.' },
  { what: 'A $400 designer winter coat', a: 'want', why: 'A warm coat is a need in Edmonton. The designer label is the want.' },
];
const rule = {
  id: '1.2.2', title: 'The 50/30/20 rule and its variants', kind: 'lesson', format: 'Budget calculator + needs-vs-wants sort', level: 'Beginner', minutes: 6, xp: 40,
  takeaway: 'Rules like 50/30/20 are starter builds, not laws. Pick the variant that fits your rent and keep savings above zero.',
  steps: [
    (api) => [...intro('Quest 2', 'A simple starter build',
      ['The ', B('50/30/20 rule'), ' splits your take-home pay three ways: 50% needs, 30% wants, 20% savings and extra debt payments. When rent is high, people tweak the numbers.']),
      h('div', { class: 'bins', style: { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' } }, VARIANTS.map((v) => h('div', { class: 'bin', style: { borderColor: '#2563eb', color: '#2563eb' } }, h('strong', {}, v.name), h('small', {}, v.when)))),
      analogy('Like a recommended rune page.', 'It’s a solid default that wins most games. Pros still tweak it for the matchup. Your matchup is your rent.'),
      wordBank(api, [
        ['Needs', 'Stuff you can’t skip without real trouble: housing, food, transport, minimum payments.'],
        ['Wants', 'Stuff that makes life fun but is optional.'],
      ])],
    (api) => {
      let pay = 3200, rent = 1450;
      const out = h('div', { class: 'stack' });
      const update = () => {
        const essentials = rent + 650; // groceries, transit, phone, utilities share
        const rows = VARIANTS.map((v) => {
          const fits = essentials <= pay * v.n;
          return h('div', { class: 'card', style: { padding: '12px 16px', borderColor: fits ? '#86efac' : 'var(--line)' } },
            h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('strong', {}, v.name),
              h('span', { style: { fontWeight: 700, color: fits ? 'var(--green)' : 'var(--orange)', fontSize: '14px' } }, fits ? '✓ Your needs fit' : '✗ Needs don’t fit')),
            h('div', { class: 'muted', style: { fontSize: '14px' } }, `Needs ${money(pay * v.n)} · Wants ${money(pay * v.w)} · Savings ${money(pay * v.s)}`));
        });
        out.replaceChildren(h('p', { class: 'muted' }, `Your needs: rent ${money(rent)} + about $650 for groceries, transit, phone and utilities = ${money(essentials)} (${Math.round(essentials / pay * 100)}% of pay).`), ...rows);
      };
      update();
      return [h('span', { class: 'eyebrow' }, 'Try it'), h('h2', {}, 'Which build fits you?'),
        slider({ label: 'Take-home pay per month', min: 2400, max: 6000, step: 100, value: pay, oninput: (v) => { pay = v; update(); } }),
        slider({ label: 'Your rent', min: 800, max: 2200, step: 50, value: rent, oninput: (v) => { rent = v; update(); } }),
        out];
    },
    sortStep({ title: 'Need or want?', prompt: 'Need or want?', cards: NEEDS_WANTS,
      bins: [{ k: 'need', name: 'Need', hint: 'Can’t skip it', color: '#2563eb', hl: '#eef3fe' }, { k: 'want', name: 'Want', hint: 'Nice, but optional', color: '#c2410c', hl: '#fdf1ea' }],
      doneText: (r, t) => (r === t ? 'Perfect. You can smell a want from a mile away.' : 'The tricky ones are needs with a “want” upgrade on top.') }),
  ],
};

// ---------------------------------------------------------------------------
// 1.2.3 Zero-based budgeting
// ---------------------------------------------------------------------------
const ENVELOPES = [
  { k: 'rent', name: 'Rent', fixed: 1450 },
  { k: 'groceries', name: 'Groceries', min: 300, start: 0 },
  { k: 'transport', name: 'Transit or gas', min: 120, start: 0 },
  { k: 'phone', name: 'Phone + internet', min: 90, start: 0 },
  { k: 'sinking', name: 'Sinking funds', start: 0 },
  { k: 'savings', name: 'Savings + TFSA', start: 0 },
  { k: 'eatout', name: 'Eating out', start: 0 },
  { k: 'fun', name: 'Fun + games', start: 0 },
];
const zeroBased = {
  id: '1.2.3', title: 'Zero-based budgeting: every dollar gets a job', kind: 'game', format: 'Envelope game', level: 'Intermediate', minutes: 6, xp: 40,
  takeaway: 'Income minus every dollar’s job = $0. Not because you spend it all, but because saving is a job too.',
  steps: [
    (api) => [...intro('Quest 3', 'Every dollar gets a job',
      ['With ', B('zero-based budgeting'), ', you give every single dollar a job before the month starts, until there’s $0 left to assign. That doesn’t mean spending it all. “Savings” and “sinking funds” are jobs too.']),
      analogy('Like an RTS.', 'Idle workers are wasted workers. You assign every unit to something: mining, building, defending. Same with dollars. A dollar with no job wanders off and gets spent on nothing.'),
      wordBank(api, [
        ['Zero-based budget', 'A budget where income minus all your planned jobs for money equals exactly $0.'],
        ['Envelope method', 'Splitting money into categories (envelopes) and only spending what’s in each one.'],
      ])],
    (api) => {
      api.gate('Get “left to assign” to exactly $0');
      const PAY = 3200;
      const v = Object.fromEntries(ENVELOPES.map((e) => [e.k, e.fixed ?? e.start]));
      const leftEl = h('span', { class: 'big-num', style: { fontSize: '26px' } });
      const report = h('div');
      const rows = ENVELOPES.map((e) => {
        if (e.fixed) return h('div', { class: 'control' }, h('label', {}, e.name + ' (locked by lease)', h('span', {}, money(e.fixed))));
        const out = h('span', {}, money(0));
        const input = h('input', { type: 'range', min: 0, max: 900, step: 10, value: 0, 'aria-label': e.name, oninput: (ev) => {
          const others = Object.entries(v).filter(([k]) => k !== e.k).reduce((s, [, x]) => s + x, 0);
          v[e.k] = Math.min(+ev.target.value, PAY - others); ev.target.value = v[e.k]; out.textContent = money(v[e.k]); update();
        } });
        return h('div', { class: 'control' }, h('label', {}, e.name + (e.min ? ` (need at least ${money(e.min)})` : ''), out), input);
      });
      function update() {
        const left = PAY - Object.values(v).reduce((s, x) => s + x, 0);
        leftEl.textContent = money(left);
        leftEl.style.color = left === 0 ? 'var(--green)' : 'var(--ink)';
        if (left !== 0) { report.replaceChildren(); api.gate('Get “left to assign” to exactly $0'); return; }
        const issues = [];
        let pts = 100;
        ENVELOPES.filter((e) => e.min && v[e.k] < e.min).forEach((e) => { pts -= 15; issues.push(`${e.name} is under ${money(e.min)}. That envelope will run dry mid-month.`); });
        if (v.savings < 160) { pts -= 20; issues.push('Savings is under 5%. Give future you a bigger job.'); }
        if (v.sinking === 0) { pts -= 10; issues.push('No sinking funds. Christmas and car insurance will ambush you.'); }
        if (v.fun + v.eatout === 0) { pts -= 10; issues.push('Zero fun money. Budgets with no fun usually break by week two.'); }
        pts = Math.max(30, pts);
        api.setScore(pts / 100);
        report.replaceChildren(h('div', { class: 'feedback ' + (issues.length ? 'bad' : 'good') }, h('strong', {}, `Score ${pts} / 100. `),
          issues.length ? issues.join(' ') : 'Every dollar has a sensible job. Clean budget.'));
        api.open();
      }
      update();
      return [h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('h2', {}, 'Assign the $3,200'), h('div', {}, h('span', { class: 'eyebrow' }, 'Left to assign '), leftEl)),
        h('p', { class: 'muted' }, 'Drag each envelope until “left to assign” hits $0. Tip: fill the must-haves first.'),
        h('div', { class: 'grid2' }, rows), report];
    },
    ask({
      q: 'Maya’s zero-based budget ends at $0 left to assign. Which is true?',
      options: ['She’ll spend all her money this month', 'Every dollar has a planned job, including savings', 'She has no emergency fund'],
      answer: 1,
      explain: '$0 left to assign just means nothing is un-planned. If $500 of those dollars have the job “savings,” they’re still saved.',
    }),
  ],
};

// ---------------------------------------------------------------------------
// 1.2.4 Sinking funds
// ---------------------------------------------------------------------------
const GOALS = [
  { n: 'Christmas gifts', cost: 600, months: 12 },
  { n: 'Car insurance renewal', cost: 1300, months: 8 },
  { n: 'Winter tires', cost: 900, months: 10 },
  { n: 'Summer trip to the Rockies', cost: 1500, months: 6 },
  { n: 'New phone', cost: 1000, months: 18 },
  { n: 'Costco membership', cost: 65, months: 4 },
];
const sinking = {
  id: '1.2.4', title: 'Sinking funds for known future costs', kind: 'lesson', format: 'Build your jars', level: 'Intermediate', minutes: 4, xp: 30,
  takeaway: 'Cost ÷ months until due = what to save each month. Known costs stop being emergencies.',
  steps: [
    (api) => [...intro('Quest 4', 'No more “surprise” bills',
      ['A ', B('sinking fund'), ' is a jar for a cost you know is coming. You fill it a little each month, so when the bill lands, the cash is already sitting there.']),
      h('div', { class: 'big-num', style: { textAlign: 'center', fontSize: '26px' } }, 'Cost ÷ months left = per month'),
      analogy('Like saving up Robux for a limited drop.', 'You know the date. You know the price. Stack a bit every week and you’re ready when it hits, instead of begging on release day.'),
      wordBank(api, [['Sinking fund', 'Money you save a little at a time for a cost you know is coming.']])],
    (api) => {
      api.gate('Turn on at least 3 jars');
      const on = new Set();
      const total = h('div', { class: 'big-num' });
      const jars = h('div', { class: 'grid2' });
      const btns = GOALS.map((g, i) => {
        const b = h('button', { class: 'item', type: 'button', 'aria-pressed': 'false', onclick: () => {
          on.has(i) ? on.delete(i) : on.add(i);
          b.classList.toggle('on', on.has(i)); b.setAttribute('aria-pressed', on.has(i)); b.querySelector('.box').textContent = on.has(i) ? '✓' : '';
          update();
        } }, h('span', { class: 'box' }), h('span', { class: 'iname' }, `${g.n} · due in ${g.months} months`), h('span', { class: 'ival' }, money(g.cost)));
        return b;
      });
      function update() {
        let sum = 0;
        jars.replaceChildren(...[...on].map((i) => {
          const g = GOALS[i], m = g.cost / g.months; sum += m;
          return h('div', { class: 'card', style: { padding: '12px 14px', display: 'flex', gap: '12px', alignItems: 'center' } },
            h('div', { class: 'jar', style: { width: '44px', height: '60px', flexShrink: 0 } }, h('div', { class: 'jar-fill', style: { background: '#15803d', height: Math.min(100, 100 / g.months * 3) + '%' } })),
            h('div', {}, h('strong', { style: { fontSize: '14px' } }, g.n), h('div', { class: 'muted', style: { fontSize: '13px' } }, `${money(g.cost)} ÷ ${g.months} = `, h('strong', { style: { color: 'var(--green)' } }, money(Math.ceil(m)) + '/mo'))));
        }));
        total.textContent = 'Total: ' + money(Math.ceil(sum)) + ' / month';
        if (on.size >= 3) api.open();
      }
      update();
      return [h('span', { class: 'eyebrow' }, 'Try it'), h('h2', {}, 'Pick your jars'),
        h('p', { class: 'lead' }, 'Tap the costs coming up in your life. See what each one needs per month.'),
        h('div', { class: 'items' }, btns), total, jars];
    },
    ask({
      q: 'Your $900 winter tires are due in 10 months. You already have $200 saved for them. How much per month now?',
      options: ['$90', '$70', '$110'],
      answer: 1,
      explain: 'What’s left: $900 − $200 = $700. Spread over 10 months: $700 ÷ 10 = $70 a month.',
    }),
  ],
};

// ---------------------------------------------------------------------------
// 1.2.5 Automating your money
// ---------------------------------------------------------------------------
const PIPE = ['Paycheque lands in chequing', 'Auto-transfer to savings, TFSA and sinking funds', 'Bills auto-pay on their due dates', 'Spend what’s left, guilt-free'];
const automate = {
  id: '1.2.5', title: 'Automate it: payday transfers and buckets', kind: 'lesson', format: 'Build-the-pipeline game', level: 'Intermediate', minutes: 4, xp: 30,
  takeaway: 'Willpower runs out. Automation doesn’t. Set it up once, and your budget runs itself.',
  steps: [
    (api) => {
      const nodes = [['Payday', '#2563eb'], ['Chequing', '#1c1c1a'], ['Savings / TFSA', '#15803d'], ['Sinking funds', '#7c3aed'], ['Bills', '#c2410c'], ['Spending', '#a16207']];
      const svg = h('svg', { viewBox: '0 0 520 200', width: '100%', role: 'img', 'aria-label': 'Money pipeline: payday flows into chequing, which feeds savings, sinking funds, bills and spending' });
      const flow = (d, c) => svg.append(h('path', { d, fill: 'none', stroke: c, 'stroke-width': 6, 'stroke-linecap': 'round', class: 'flow' }));
      flow('M80 100 H170', '#2563eb');
      [[40, '#15803d'], [80, '#7c3aed'], [120, '#c2410c'], [160, '#a16207']].forEach(([y, c]) => flow(`M250 100 C 300 100, 300 ${y}, 360 ${y}`, c));
      const box = (x, y, w, [t, c]) => svg.append(h('rect', { x, y: y - 16, width: w, height: 32, rx: 8, fill: '#fff', stroke: c, 'stroke-width': 2 }), h('text', { x: x + w / 2, y: y + 5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: c }, t));
      box(10, 100, 70, nodes[0]); box(170, 100, 80, nodes[1]);
      [40, 80, 120, 160].forEach((y, i) => box(360, y, 140, nodes[i + 2]));
      return [...intro('Quest 5', 'Make your budget run itself',
        ['Willpower is a cooldown: it runs out. ', B('Automation'), ' is a passive: always on. Set up auto-transfers once and your money sorts itself every payday.']),
        svg,
        h('ul', { class: 'keypoints' },
          h('li', {}, 'Most banks and apps (Wealthsimple included) let you schedule ', B('recurring deposits'), ' into savings or a TFSA.'),
          h('li', {}, 'Schedule them for ', B('payday'), ', not the end of the month.'),
          h('li', {}, 'Separate accounts = separate buckets, so you can see what’s for what.')),
        wordBank(api, [
          ['Recurring deposit', 'An automatic transfer that repeats on a schedule, like every payday.'],
          ['Pre-authorized debit', 'Letting a company pull a bill from your account automatically on the due date.'],
        ])];
    },
    (api) => {
      api.gate('Build the pipeline in the right order');
      const shuffled = [...PIPE].sort(() => Math.random() - 0.5);
      let picked = [], tries = 0;
      const slots = h('ol', { class: 'stack', style: { gap: '8px', paddingLeft: '22px', minHeight: '180px' } });
      const fb = h('div');
      const pool = h('div', { class: 'stack', style: { gap: '8px' } });
      const reset = h('button', { class: 'btn ghost small', type: 'button', onclick: () => { picked = []; draw(); fb.replaceChildren(); } }, 'Reset');
      function draw() {
        slots.replaceChildren(...picked.map((p) => h('li', { style: { fontWeight: 600 } }, p)));
        pool.replaceChildren(...shuffled.filter((s) => !picked.includes(s)).map((s) => h('button', { class: 'opt', type: 'button', onclick: () => { picked.push(s); draw(); if (picked.length === PIPE.length) check(); } }, s)));
      }
      function check() {
        tries++;
        const ok = picked.every((p, i) => p === PIPE[i]);
        if (ok) {
          api.setScore(tries === 1 ? 1 : tries === 2 ? 0.8 : 0.6);
          fb.replaceChildren(h('div', { class: 'feedback good' }, h('strong', {}, 'Pipeline online. '), 'Pay lands, savings leaves the same day, bills pull on schedule, and whatever’s left is yours to spend without guilt.'));
          api.open();
        } else {
          fb.replaceChildren(h('div', { class: 'feedback bad' }, h('strong', {}, 'Not quite. '), 'Hint: savings should leave right after pay lands, and spending always comes last.'));
          setTimeout(() => { picked = []; draw(); }, 1400);
        }
      }
      draw();
      return [h('span', { class: 'eyebrow' }, 'Mini-game'), h('h2', {}, 'Build your payday pipeline'),
        h('p', { class: 'lead' }, 'Tap the steps in the order they should happen on payday.'),
        h('div', { class: 'two-col', style: { alignItems: 'start' } }, pool, h('div', { class: 'card', style: { padding: '14px 18px' } }, h('span', { class: 'eyebrow' }, 'Your pipeline'), slots, reset)), fb];
    },
    ask({
      q: 'Dev sets a $200 recurring deposit into his Wealthsimple TFSA every payday. Six months later he forgot it exists. Is that a problem?',
      options: ['Yes, he should check it daily', 'No, that’s the point. It keeps working without him.', 'Yes, automatic saving is risky'],
      answer: 1,
      explain: 'Forgetting is the feature. 12 paydays × $200 = $2,400 saved without one decision. Just peek every few months to bump it up when your pay goes up.',
    }),
  ],
};

// ---------------------------------------------------------------------------
// 1.2.6 Budget survival: 12 months of life
// ---------------------------------------------------------------------------
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const EVENTS = [
  { t: 'Friends are going skiing in Jasper. Your share: $350.', choices: [['Go', 350, 'want'], ['Skip it', 0]] },
  { t: 'You drop your phone. Screen repair: $250.', choices: [['Fix it', 250, 'must']] },
  { t: 'Tax refund! +$600.', choices: [['Save all of it', -600], ['Save half, spend half', -300], ['Treat yourself', 0]] },
  { t: 'Car insurance renewal: $1,300.', choices: [['Pay it', 1300, 'irregular']] },
  { t: 'Your favourite artist is touring. Tickets: $180.', choices: [['Buy', 180, 'want'], ['Pass', 0]] },
  { t: 'The cat ate something weird. Vet bill: $400.', choices: [['Pay the vet', 400, 'must']] },
  { t: 'You got a raise: +$150 a month from now on.', choices: [['Save the raise', 'raiseSave'], ['Spend the raise', 'raiseSpend']] },
  { t: 'Car makes a grinding noise. Repair: $600.', choices: [['Fix it', 600, 'must']] },
  { t: 'Laptop dies.', choices: [['New one: $900', 900, 'must'], ['Refurbished: $450', 450, 'must']] },
  { t: 'Landlord raises rent by $50 a month.', choices: [['Ugh. Fine.', 'rentUp']] },
  { t: 'Winter is coming. Winter tires: $900.', choices: [['Buy them', 900, 'irregular']] },
  { t: 'Christmas!', choices: [['Gift budget $600', 600, 'irregular'], ['Gift budget $300', 300, 'irregular']] },
];
const survival = {
  id: '1.2.6', title: 'Budget survival: 12 months of real life', kind: 'game', format: '12-month survival game', level: 'Intermediate', minutes: 8, xp: 60,
  takeaway: 'Budgets don’t break from one big thing. They break from a dozen “surprises” that were predictable. Savings + sinking funds = you survive them all.',
  steps: [
    (api) => [...intro('Quest 6 · Game', 'Can your budget survive a year?',
      'You take home $3,200 a month. Rent and basics eat $1,750. You start with $500 in savings. Set your plan, then play 12 months of life events. Anything you can’t cover goes on a credit card at about 20%.'),
      analogy('It’s a roguelike run.', 'Your build (the budget) is set at the start. Each month throws a random-ish event. A good build survives the run. A greedy build dies in month 4.')],
    (api) => {
      const plan = (api._plan ||= { save: 0.1, sink: 150 });
      const summary = h('p', { class: 'lead' });
      const upd = () => {
        const wants = 3200 - 1750 - 3200 * plan.save - plan.sink;
        summary.replaceChildren('Each month: ', B(money(3200 * plan.save)), ' to savings, ', B(money(plan.sink)), ' to sinking funds, ', B(money(wants)), ' for wants.');
      };
      upd();
      return [h('span', { class: 'eyebrow' }, 'Pick your build'), h('h2', {}, 'Set your budget'),
        slider({ label: 'Savings per month', min: 0, max: 0.3, step: 0.01, value: plan.save, fmt: (v) => Math.round(v * 100) + '% (' + money(3200 * v) + ')', oninput: (v) => { plan.save = v; upd(); } }),
        slider({ label: 'Sinking funds per month (for known yearly costs)', min: 0, max: 300, step: 25, value: plan.sink, oninput: (v) => { plan.sink = v; upd(); } }),
        summary,
        h('p', { class: 'muted' }, 'Wants money gets spent every month (that’s what it’s for). Fun one-off events come out of savings.')];
    },
    (api) => {
      api.gate('Survive all 12 months');
      const plan = api._plan || { save: 0.1, sink: 150 };
      const st = { m: 0, sav: 500, sink: 0, debt: 0, extra: 0, everDebt: false, hist: { sav: [500], debt: [0] } };
      const card = h('div');
      const stats = h('div', { class: 'row', style: { gap: '14px' } });
      const chart = h('div');
      const log = h('div', { class: 'history' });
      const pay = (amt, kind) => {
        let left = amt;
        if (kind === 'irregular') { const u = Math.min(st.sink, left); st.sink -= u; left -= u; }
        const u2 = Math.min(st.sav, left); st.sav -= u2; left -= u2;
        st.debt += left;
        return left;
      };
      function drawStats() {
        const s = (label, v, c) => h('div', { class: 'card', style: { padding: '10px 14px', flex: 1, minWidth: '120px' } }, h('span', { class: 'eyebrow' }, label), h('div', { class: 'big-num', style: { fontSize: '22px', color: c } }, money(v)));
        stats.replaceChildren(s('Savings', st.sav, 'var(--green)'), s('Sinking funds', st.sink, '#7c3aed'), s('Card debt', st.debt, st.debt ? 'var(--orange)' : 'var(--ink)'));
        const series = [{ values: st.hist.sav, color: '#15803d', label: 'Savings' }, { values: st.hist.debt, color: '#c2410c', label: 'Debt' }];
        chart.replaceChildren(legend(series), lineChart(series, { h: 180, xLabel: (i) => (i ? MONTHS[i - 1] : 'Start') }));
      }
      function month() {
        if (st.m >= 12) return end();
        const ev = EVENTS[st.m];
        card.replaceChildren(h('div', { class: 'event', style: { borderColor: 'var(--blue)', background: 'var(--blue-soft)' } },
          h('span', { class: 'eyebrow', style: { color: 'var(--blue)' } }, `${MONTHS[st.m]} · month ${st.m + 1} of 12`),
          h('h2', { style: { margin: '4px 0 12px', fontSize: '20px' } }, ev.t),
          h('div', { class: 'row' }, ev.choices.map(([label, amt, kind]) => h('button', { class: 'btn', type: 'button', onclick: () => choose(label, amt, kind) }, label)))));
      }
      function choose(label, amt, kind) {
        // payday: interest on debt, then savings + sinking (debt gets paid first)
        st.debt *= 1.0167;
        let save = 3200 * plan.save + st.extra;
        const toDebt = Math.min(st.debt, save); st.debt -= toDebt; save -= toDebt;
        st.sav += save; st.sink += plan.sink;
        let note = '';
        if (amt === 'raiseSave') { st.extra += 150; note = 'Raise goes straight to savings. Future you says thanks.'; }
        else if (amt === 'raiseSpend') { note = 'Lifestyle creep: you’re richer on paper, not in the bank.'; }
        else if (amt === 'rentUp') { st.extra -= 50; note = 'Rent up $50: that comes out of what you save each month.'; }
        else if (amt < 0) { st.sav += -amt; note = `+${money(-amt)} to savings.`; }
        else if (amt > 0) { const short = pay(amt, kind); note = short > 0 ? `${money(short)} went on the credit card.` : kind === 'irregular' && plan.sink ? 'Sinking funds handled it. 😎' : 'Covered from savings.'; }
        else note = 'Nothing spent.';
        if (st.debt > 0.5) st.everDebt = true;
        st.hist.sav.push(Math.round(st.sav)); st.hist.debt.push(Math.round(st.debt));
        log.prepend(h('div', { class: 'hist-item ' + (st.debt > 0.5 ? 'no' : 'ok') }, h('span', { class: 'mark' }, MONTHS[st.m]), h('span', {}, `${label}. ${note}`)));
        st.m++; drawStats(); month();
      }
      function end() {
        const final = st.sav + st.sink - st.debt;
        const pts = Math.max(10, Math.min(100, Math.round(50 + final / 100)));
        api.setScore(pts / 100);
        if (!st.everDebt) award('survivor', 'Survivor');
        card.replaceChildren(h('div', { class: 'event', style: st.debt ? {} : { borderColor: 'var(--green)', background: 'var(--green-soft)' } },
          h('span', { class: 'eyebrow' }, `Year complete · score ${pts} / 100`),
          h('h2', { style: { margin: '4px 0 8px' } }, st.everDebt ? (st.debt ? `You ended with ${money(st.debt)} of card debt.` : 'You survived, but touched the credit card.') : 'Flawless year. Not one dollar of debt.'),
          h('p', {}, `Savings ${money(st.sav)} + sinking funds ${money(st.sink)} − debt ${money(st.debt)} = ${money(final)}. ${st.everDebt ? 'Try more savings or sinking funds next run.' : ''}`),
          h('button', { class: 'btn ghost small', type: 'button', onclick: () => api.restart() }, 'Run it again')));
        api.open();
      }
      api.restart = () => { Object.assign(st, { m: 0, sav: 500, sink: 0, debt: 0, extra: 0, everDebt: false, hist: { sav: [500], debt: [0] } }); log.replaceChildren(); api.gate('Survive all 12 months'); drawStats(); month(); };
      drawStats(); month();
      return [h('span', { class: 'eyebrow' }, 'Survive'), card, stats, chart, h('span', { class: 'eyebrow' }, 'Log'), log];
    },
  ],
};

// ---------------------------------------------------------------------------
// 1.2.7 Boss quiz
// ---------------------------------------------------------------------------
const boss = bossQuiz({
  id: '1.2.7', title: 'Boss quiz: Budget Boss', badgeName: 'Budget Boss', perfect: ['budget-flawless', 'Budget Flawless'],
  takeaway: 'Module 1.2 cleared. You can build a budget, automate it, and survive a year of surprises. Next: safety nets.',
  questions: [
    { q: 'Nadia takes home $3,800 a month. Using 50/30/20, how much is her wants budget?',
      options: ['$760', '$1,140', '$1,900'], answer: 1,
      explain: 'Wants are 30%: 0.30 × 3,800 = $1,140. ($1,900 is needs at 50%, $760 is savings at 20%.)' },
    { q: 'Omar’s rent is $1,700 and he takes home $3,000. His needs come to $2,350 total. Which build fits?',
      options: ['50/30/20', '60/20/20', '70/20/10 (or tighter)'], answer: 2,
      explain: 'Needs are 2,350 ÷ 3,000 ≈ 78% of pay. Even 70% ($2,100) is short. He should start at 70/20/10 or 80/10/10, and work on rent or income over time. Still saving something beats zero.' },
    { q: 'Which is a “want” under 50/30/20?',
      options: ['Minimum payment on a student loan', 'Your Xbox Game Pass subscription', 'Tenant insurance'], answer: 1,
      explain: 'Game Pass is fun but optional. Minimum payments and tenant insurance protect you from real damage, so they’re needs.' },
    { q: 'Lena’s zero-based budget: income $2,900. Jobs so far add up to $2,760. What should she do?',
      options: ['Nothing, $140 extra is fine', 'Give the last $140 a job, like savings or a sinking fund', 'Spend $140 on whatever'], answer: 1,
      explain: 'Zero-based means $0 left to assign. Unassigned money tends to vanish. Give it a job, even if that job is “extra savings.”' },
    { q: 'A $1,200 trip is 8 months away. How much should go into its sinking fund each month?',
      options: ['$100', '$150', '$120'], answer: 1,
      explain: '$1,200 ÷ 8 = $150 a month. Start later and it gets more painful: at 4 months it’s $300 a month.' },
    { q: 'Which payday order is the most “pay yourself first”?',
      options: ['Spend, then pay bills, then save what’s left', 'Pay lands → auto-save → bills → spend the rest', 'Save once a year with your tax refund'], answer: 1,
      explain: 'Savings leaves the same day pay lands. Bills pull on their dates. Spending is whatever’s left, guilt-free.' },
    { q: 'Theo gets a $300/month raise and immediately upgrades his car payment by $300. What’s that called?',
      options: ['Lifestyle creep', 'A sinking fund', 'Paying yourself first'], answer: 0,
      explain: 'Lifestyle creep: spending rises to match income, so savings never grows. A common move: save at least half of every raise.' },
    { q: 'Ari saves 0% but has a $2,000 credit limit “for emergencies.” A $600 repair hits. At ~20% APR, about how much interest if she pays it off over a year?',
      options: ['About $0', 'About $65', 'About $240'], answer: 1,
      explain: 'Paying $600 down over 12 months means an average balance of about $325. 20% of that ≈ $65. Not huge, but it’s money spent on nothing, and it stacks with every “surprise.” An emergency fund costs $0.' },
  ],
});

export const lessons = [payFirst, rule, zeroBased, sinking, automate, survival, boss];

export function preview() {
  const s = h('svg', { viewBox: '0 0 190 116', width: '100%', height: '100%', 'aria-hidden': 'true' });
  [['#2563eb', 50], ['#c2410c', 30], ['#15803d', 20]].forEach(([c, p], i) => {
    const x = 24 + i * 56;
    s.append(h('rect', { x, y: 14, width: 40, height: 86, rx: 8, fill: '#ecebe6' }), h('rect', { x, y: 100 - p * 1.6, width: 40, height: p * 1.6, rx: 6, fill: c, class: 'water' }),
      h('text', { x: x + 20, y: 112, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#3d3d3a' }, p + '%'));
  });
  return s;
}
