// Module 1.4 · The math of time
import { h, money, B, intro, analogy, wordBank, slider, ask, bossQuiz, award, lineChart, legend, question } from './kit.js';

const fv = (pv, r, n) => pv * Math.pow(1 + r, n);
const k = (v) => (Math.abs(v) >= 1000 ? '$' + Math.round(v / 1000) + 'k' : money(v));
const segmented = (opts, value, onpick) => {
  const seg = h('div', { class: 'seg', role: 'group' });
  opts.forEach(([v, label]) => {
    const b = h('button', { type: 'button', class: v === value ? 'on' : '', onclick: () => { [...seg.children].forEach((x) => x.classList.toggle('on', x === b)); onpick(v); } }, label);
    seg.append(b);
  });
  return seg;
};
const SIDE_QUEST = 'https://github.com/haywirebanana/plutus/blob/main/side-quests/compound_simulator.py';

// ---------------------------------------------------------------------------
// 1.4.1 Simple vs compound interest
// ---------------------------------------------------------------------------
const compound = {
  id: '1.4.1', title: 'Simple vs compound interest', kind: 'lesson', format: 'Snowball animation', level: 'Beginner', minutes: 5, xp: 30,
  takeaway: 'Compound interest is interest on your interest. Time is the secret ingredient: the longer it rolls, the faster it grows.',
  steps: [
    (api) => [...intro('Quest 1', 'The snowball',
      [B('Simple interest'), ' pays you on your original money only. ', B('Compound interest'), ' pays you on your money ', B('plus all the interest you’ve already earned'), '. Year after year, the snowball picks up more snow.']),
      h('div', { class: 'snowball-stage', 'aria-hidden': 'true' }, h('div', { class: 'snowball' })),
      analogy('It’s like stacking Nasus Q.', 'Early game the stacks feel tiny. But every stack makes the next farm easier, and by late game it one-shots towers. Compound interest is a stacking ability for your money.'),
      wordBank(api, [
        ['Simple interest', 'Interest paid only on the original amount.'],
        ['Compound interest', 'Interest paid on the original amount plus past interest. Interest on interest.'],
        ['Principal', 'The original amount of money you put in or borrowed.'],
      ])],
    (api) => {
      api.gate('Slide the years past 20');
      let years = 10, rate = 0.07;
      const box = h('div'), nums = h('p', { class: 'lead' });
      const update = () => {
        const simple = [], comp = [];
        for (let y = 0; y <= years; y++) { simple.push(5000 * (1 + rate * y)); comp.push(fv(5000, rate, y)); }
        const series = [{ values: comp, color: '#15803d', label: 'Compound' }, { values: simple, color: '#9a9a95', label: 'Simple' }];
        box.replaceChildren(legend(series), lineChart(series, { yFmt: k, xLabel: (i) => 'Yr ' + i }));
        nums.replaceChildren(`$5,000 at ${Math.round(rate * 1000) / 10}% for ${years} years: simple gets you `, B(money(simple[years])), ', compound gets you ', B(money(comp[years])), `. That’s ${money(comp[years] - simple[years])} of free snow.`);
        if (years >= 20) api.open();
      };
      update();
      return [h('span', { class: 'eyebrow' }, 'Try it'), h('h2', {}, '$5,000, two ways'),
        slider({ label: 'Years', min: 1, max: 40, step: 1, value: years, fmt: (v) => v + ' years', oninput: (v) => { years = v; update(); } }),
        slider({ label: 'Interest rate', min: 0.01, max: 0.12, step: 0.005, value: rate, fmt: (v) => (Math.round(v * 1000) / 10) + '%', oninput: (v) => { rate = v; update(); } }),
        box, nums];
    },
    ask({
      q: 'You put $1,000 in at 10% compound interest. After year 1 you have $1,100. What do you have after year 2?',
      options: ['$1,200', '$1,210', '$1,100'],
      answer: 1,
      explain: 'Year 2 pays 10% on $1,100, not $1,000: $1,100 × 1.10 = $1,210. That extra $10 is interest on interest. Tiny now, huge in 30 years.',
    }),
  ],
};

// ---------------------------------------------------------------------------
// 1.4.2 Rule of 72 (speed round)
// ---------------------------------------------------------------------------
const SPEED = [
  { q: '6% a year. Years to double?', options: ['6', '12', '18'], answer: 1 },
  { q: '9% a year. Years to double?', options: ['8', '9', '12'], answer: 0 },
  { q: '3% a year. Years to double?', options: ['24', '12', '36'], answer: 0 },
  { q: 'Want to double in 8 years. Rate needed?', options: ['6%', '9%', '12%'], answer: 1 },
  { q: '12% a year. Years to double?', options: ['6', '8', '12'], answer: 0 },
  { q: '2% inflation. Years until prices double?', options: ['18', '24', '36'], answer: 2 },
  { q: '4% a year. Years to double?', options: ['18', '14', '24'], answer: 0 },
  { q: 'Want to double in 6 years. Rate needed?', options: ['8%', '10%', '12%'], answer: 2 },
];
const rule72 = {
  id: '1.4.2', title: 'The Rule of 72: doubling, in your head', kind: 'game', format: 'Speed-round quiz', level: 'Beginner', minutes: 4, xp: 40,
  takeaway: '72 ÷ rate = years to double. Works for investments, debt and inflation.',
  steps: [
    (api) => [...intro('Quest 2', 'A cheat code for doubling',
      ['Want to know how long it takes money to double? ', B('72 ÷ interest rate = years'), '. At 8%, 72 ÷ 8 = 9 years. No calculator needed.']),
      h('div', { class: 'grid2' },
        h('div', { class: 'card', style: { padding: '14px 16px' } }, h('strong', {}, 'Investing at 8%'), h('div', { class: 'muted' }, '72 ÷ 8 = 9 years to double')),
        h('div', { class: 'card', style: { padding: '14px 16px' } }, h('strong', {}, 'Credit card at 20%'), h('div', { class: 'muted' }, '72 ÷ 20 ≈ 3.6 years for unpaid debt to double 😬'))),
      analogy('Like knowing your cooldowns by heart.', 'Pros don’t pull out a calculator mid-fight. They just know. Rule of 72 makes you that person in money conversations.'),
      wordBank(api, [['Rule of 72', '72 ÷ the yearly rate ≈ years for money (or debt, or prices) to double.']])],
    (api) => {
      api.gate('Finish the speed round');
      let i = 0, right = 0, fast = 0, timer = null, t0 = 0;
      const area = h('div', { class: 'stack' });
      const prog = h('span', { class: 'pill' });
      const clock = h('div', { class: 'bar', style: { height: '10px' } }, h('div', { class: 'bar-fill', style: { transition: 'none' } }));
      const LIMIT = 12000;
      const start = h('button', { class: 'btn', type: 'button', onclick: () => { start.remove(); ask(); } }, '▶ Start (12 seconds per question)');
      function tick() {
        const left = Math.max(0, LIMIT - (Date.now() - t0));
        clock.firstChild.style.width = (left / LIMIT * 100) + '%';
        clock.firstChild.style.background = left < 4000 ? 'var(--orange)' : 'var(--blue)';
        if (left === 0) answer(-1); else timer = requestAnimationFrame(tick);
      }
      function ask() {
        prog.textContent = `${i + 1} / ${SPEED.length} · ${right} right`;
        if (i >= SPEED.length) return done();
        const item = SPEED[i];
        area.replaceChildren(h('h2', {}, item.q), clock,
          h('div', { class: 'bins' }, item.options.map((o, j) => h('button', { class: 'bin', type: 'button', style: { borderColor: '#2563eb', color: '#2563eb' }, onclick: () => answer(j) }, h('strong', { style: { fontSize: '26px' } }, o)))));
        t0 = Date.now(); timer = requestAnimationFrame(tick);
      }
      function answer(j) {
        cancelAnimationFrame(timer);
        const ok = j === SPEED[i].answer;
        if (ok) { right++; if (Date.now() - t0 < LIMIT) fast++; }
        const btns = area.querySelectorAll('.bin');
        btns.forEach((b, x) => { b.disabled = true; if (x === SPEED[i].answer) b.classList.add('correct'); });
        area.append(h('div', { class: 'feedback ' + (ok ? 'good' : 'bad') }, j === -1 ? 'Time’s up! ' : ok ? 'Yes! ' : 'Nope. ', `72 ÷ ${SPEED[i].q.match(/\d+/)[0]} = ${Math.round(72 / +SPEED[i].q.match(/\d+/)[0] * 10) / 10}.`));
        i++;
        setTimeout(ask, 1100);
      }
      function done() {
        area.replaceChildren(h('div', { class: 'sort-card' }, h('div', { class: 'what' }, `${right} / ${SPEED.length}`), h('p', { class: 'muted' }, right >= 7 ? 'Big brain. Speed Demon unlocked.' : 'Run it back and beat the clock.')));
        api.setScore(Math.max(0.4, right / SPEED.length));
        if (right >= 7) award('speed-demon', 'Speed Demon');
        api.open();
      }
      return [h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('h2', {}, 'Speed round'), prog), h('p', { class: 'muted' }, 'Get 7 of 8 for the Speed Demon badge.'), start, area];
    },
  ],
};

// ---------------------------------------------------------------------------
// 1.4.3 APR vs APY
// ---------------------------------------------------------------------------
const apr = {
  id: '1.4.3', title: 'APR vs APY: the rate behind the rate', kind: 'lesson', format: 'Compounding dial', level: 'Intermediate', minutes: 5, xp: 30,
  takeaway: 'APR is the sticker rate. APY (effective rate) includes compounding. On debt, look for the true cost; on savings, compare APYs.',
  steps: [
    (api) => [...intro('Quest 3', 'Same rate, different results',
      [B('APR'), ' is the yearly rate on the sticker. But if interest gets added more often (monthly, daily), you earn or pay interest on interest within the year. The real yearly result is the ', B('APY'), ' (or “effective annual rate”).']),
      h('div', { class: 'big-num', style: { textAlign: 'center', fontSize: '24px' } }, 'APY = (1 + APR ÷ n)ⁿ − 1'),
      h('p', { class: 'muted', style: { textAlign: 'center' } }, 'n = how many times a year interest is added'),
      analogy('APR is the base damage. APY is damage after crits.', 'The tooltip says 20, but with crits stacking, the real DPS is higher. Compounding is the crit.'),
      wordBank(api, [
        ['APR', 'Annual percentage rate. The yearly rate before counting compounding.'],
        ['APY', 'Annual percentage yield. What you really earn or pay in a year, including compounding.'],
        ['Compounding frequency', 'How often interest gets added: yearly, monthly, daily.'],
      ])],
    (api) => {
      api.gate('Try daily compounding');
      let r = 0.2099, n = 1;
      const out = h('div', { class: 'stack' });
      const update = () => {
        const apy = Math.pow(1 + r / n, n) - 1;
        out.replaceChildren(h('div', { class: 'row', style: { gap: '28px' } },
          h('div', {}, h('span', { class: 'eyebrow' }, 'APR (sticker)'), h('div', { class: 'big-num' }, (r * 100).toFixed(2) + '%')),
          h('div', {}, h('span', { class: 'eyebrow' }, 'APY (real)'), h('div', { class: 'big-num', style: { color: 'var(--orange)' } }, (apy * 100).toFixed(2) + '%'))),
          h('p', { class: 'lead' }, `On a $2,000 balance left alone for a year: `, B(money(2000 * apy)), ` in interest, vs ${money(2000 * r)} if it were simple.`));
        if (n === 365) api.open();
      };
      update();
      return [h('span', { class: 'eyebrow' }, 'Try it'), h('h2', {}, 'Turn the compounding dial'),
        slider({ label: 'APR', min: 0.01, max: 0.3, step: 0.0025, value: r, fmt: (v) => (v * 100).toFixed(2) + '%', oninput: (v) => { r = v; update(); } }),
        segmented([[1, 'Yearly'], [12, 'Monthly'], [365, 'Daily']], n, (v) => { n = v; update(); }), out];
    },
    ask({
      q: 'Two HISAs: Bank A pays 4.00% compounded yearly. Bank B pays 3.95% compounded monthly. Which earns more?',
      options: ['Bank A: higher number', 'Bank B: about 4.02% APY', 'Exactly the same'],
      answer: 1,
      explain: '(1 + 0.0395 ÷ 12)¹² − 1 ≈ 4.02%. Slightly better than A’s 4.00%. Always compare APY to APY.',
    }),
  ],
};

// ---------------------------------------------------------------------------
// 1.4.4 Time value of money
// ---------------------------------------------------------------------------
const tvm = {
  id: '1.4.4', title: 'Time value of money: $1,000 today vs later', kind: 'lesson', format: 'Now-or-later choices', level: 'Intermediate', minutes: 6, xp: 30,
  takeaway: 'A dollar today is worth more than a dollar later, because today’s dollar can be earning. Compare offers by growing (or shrinking) them to the same date.',
  steps: [
    (api) => [...intro('Quest 4', 'Why “later” costs you',
      ['$1,000 today beats $1,000 next year. Today’s money can be invested and grow. That’s the ', B('time value of money'), '.']),
      h('div', { class: 'grid2' },
        h('div', { class: 'card', style: { padding: '14px 16px' } }, h('strong', {}, 'Future value (FV)'), h('div', { class: 'muted' }, 'What money today grows into: FV = PV × (1 + r)ⁿ')),
        h('div', { class: 'card', style: { padding: '14px 16px' } }, h('strong', {}, 'Present value (PV)'), h('div', { class: 'muted' }, 'What future money is worth today: PV = FV ÷ (1 + r)ⁿ'))),
      analogy('Like a daily login bonus.', 'Taking the reward today means it starts working for you now. Waiting means you miss the stacking.'),
      wordBank(api, [
        ['Time value of money', 'Money now is worth more than the same money later, because it can grow in the meantime.'],
        ['Present value', 'What a future amount is worth in today’s dollars.'],
        ['Future value', 'What today’s money grows to after earning a return.'],
      ])],
    (api) => {
      api.gate('Play with the offer');
      let later = 1200, years = 3, r = 0.05; let touched = 0;
      const out = h('div', { class: 'stack' });
      const update = () => {
        const grown = fv(1000, r, years), pv = later / Math.pow(1 + r, years);
        const takeNow = grown > later;
        out.replaceChildren(
          h('div', { class: 'grid2' },
            h('div', { class: 'card', style: { padding: '14px 16px', borderColor: takeNow ? 'var(--green)' : 'var(--line)' } }, h('span', { class: 'eyebrow' }, 'Take $1,000 now'), h('div', { class: 'big-num', style: { fontSize: '24px' } }, money(grown)), h('small', { class: 'muted' }, `after ${years} years at ${(r * 100).toFixed(1)}%`)),
            h('div', { class: 'card', style: { padding: '14px 16px', borderColor: !takeNow ? 'var(--green)' : 'var(--line)' } }, h('span', { class: 'eyebrow' }, `Wait for ${money(later)}`), h('div', { class: 'big-num', style: { fontSize: '24px' } }, money(later)), h('small', { class: 'muted' }, `worth ${money(pv)} in today’s money`))),
          h('p', { class: 'lead' }, takeNow ? ['Take the money now. Invested, it beats the later offer by ', B(money(grown - later)), '.'] : ['Wait. The later offer beats what $1,000 could grow to by ', B(money(later - grown)), '.']));
        if (++touched > 2) api.open();
      };
      update();
      return [h('span', { class: 'eyebrow' }, 'Try it'), h('h2', {}, '$1,000 now, or more later?'),
        slider({ label: 'Later offer', min: 1000, max: 2000, step: 25, value: later, oninput: (v) => { later = v; update(); } }),
        slider({ label: 'Years to wait', min: 1, max: 10, step: 1, value: years, fmt: (v) => v + ' yrs', oninput: (v) => { years = v; update(); } }),
        slider({ label: 'What you could earn meanwhile', min: 0.01, max: 0.1, step: 0.005, value: r, fmt: (v) => (v * 100).toFixed(1) + '%', oninput: (v) => { r = v; update(); } }),
        out];
    },
    (api) => {
      api.gate('Answer to continue');
      return question({
        q: 'Your aunt offers $5,000 today or $6,000 in 5 years. You could earn 7% a year investing. Which is better?',
        options: ['$6,000 in 5 years', '$5,000 today', 'Same thing'],
        answer: 1,
        explain: '$5,000 × 1.07⁵ ≈ $7,013. That beats $6,000. Even though $6,000 sounds bigger, today’s money wins.',
      }, () => api.open());
    },
  ],
};

// ---------------------------------------------------------------------------
// 1.4.5 Real vs nominal
// ---------------------------------------------------------------------------
const real = {
  id: '1.4.5', title: 'Real vs nominal returns', kind: 'lesson', format: 'Two-line chart', level: 'Advanced', minutes: 5, xp: 30,
  takeaway: 'Nominal is the number on the screen. Real is what it can buy. Real ≈ nominal − inflation.',
  steps: [
    (api) => [...intro('Quest 5', 'The number lies (a little)',
      [B('Nominal return'), ' is what your account says it grew. ', B('Real return'), ' is that growth after inflation, which is what actually matters for what you can buy.']),
      h('div', { class: 'big-num', style: { textAlign: 'center', fontSize: '24px' } }, 'Real ≈ Nominal − Inflation'),
      analogy('It’s like a stat boost while the enemies level up too.', '+10% damage sounds great. If enemies got +3% HP the same patch, your real buff is closer to 7%.'),
      wordBank(api, [
        ['Nominal return', 'Growth before adjusting for inflation. The number your app shows.'],
        ['Real return', 'Growth after inflation. What it means for your buying power.'],
      ])],
    (api) => {
      api.gate('Move both sliders');
      let nom = 0.07, inf = 0.025, a = 0, b = 0;
      const box = h('div'), txt = h('p', { class: 'lead' });
      const update = () => {
        const realR = (1 + nom) / (1 + inf) - 1;
        const n = [], rr = [];
        for (let y = 0; y <= 30; y++) { n.push(fv(10000, nom, y)); rr.push(fv(10000, realR, y)); }
        const series = [{ values: n, color: '#2563eb', label: 'Nominal (what the app shows)' }, { values: rr, color: '#15803d', label: 'Real (today’s buying power)' }];
        box.replaceChildren(legend(series), lineChart(series, { yFmt: k, xLabel: (i) => 'Yr ' + i }));
        txt.replaceChildren(`$10,000 for 30 years: your app shows `, B(money(n[30])), `, but in today’s dollars that buys about `, B(money(rr[30])), `. Real return ≈ ${(realR * 100).toFixed(1)}% a year.`);
        if (a && b) api.open();
      };
      update();
      return [h('span', { class: 'eyebrow' }, 'Try it'), h('h2', {}, 'What your money really buys'),
        slider({ label: 'Nominal return', min: 0, max: 0.12, step: 0.005, value: nom, fmt: (v) => (v * 100).toFixed(1) + '%', oninput: (v) => { nom = v; a = 1; update(); } }),
        slider({ label: 'Inflation', min: 0, max: 0.08, step: 0.005, value: inf, fmt: (v) => (v * 100).toFixed(1) + '%', oninput: (v) => { inf = v; b = 1; update(); } }),
        box, txt];
    },
    ask({
      q: 'A GIC pays 4.5% and inflation is 3%. What’s the real return, roughly?',
      options: ['7.5%', 'About 1.5%', '−3%'],
      answer: 1,
      explain: '4.5% − 3% ≈ 1.5% (exactly: 1.045 ÷ 1.03 − 1 ≈ 1.46%). You’re growing your buying power, just slowly.',
    }),
  ],
};

// ---------------------------------------------------------------------------
// 1.4.6 Start at 25 vs 35
// ---------------------------------------------------------------------------
function monthlyFV(monthly, rate, months) { const r = rate / 12; let v = 0; const path = []; for (let i = 0; i < months; i++) { v = v * (1 + r) + monthly; if (i % 12 === 11) path.push(v); } return { v, path }; }
const startEarly = {
  id: '1.4.6', title: 'Start at 25 vs 35: the cost of waiting', kind: 'lesson', format: 'Compound simulator + Python side quest', level: 'Advanced', minutes: 6, xp: 40,
  takeaway: 'Time in the market is the strongest stat you have at 23. Starting 10 years earlier can more than double the end result.',
  steps: [
    (api) => {
      api.gate('Move a slider');
      let monthly = 300, rate = 0.07, a = 25, b = 35;
      const box = h('div'), txt = h('div', { class: 'stack' });
      const update = () => {
        const A = monthlyFV(monthly, rate, (65 - a) * 12), Bv = monthlyFV(monthly, rate, (65 - b) * 12);
        const pad = (path, start) => [...new Array(start - a).fill(0), 0, ...path];
        const series = [{ values: pad(A.path, a), color: '#15803d', label: `Start at ${a}` }, { values: pad(Bv.path, b), color: '#c2410c', label: `Start at ${b}` }];
        box.replaceChildren(legend(series), lineChart(series, { yFmt: k, xLabel: (i) => 'Age ' + (a + i) }));
        txt.replaceChildren(
          h('div', { class: 'grid2' },
            h('div', { class: 'card', style: { padding: '12px 16px' } }, h('span', { class: 'eyebrow' }, `Start at ${a}`), h('div', { class: 'big-num', style: { fontSize: '24px', color: 'var(--green)' } }, money(A.v)), h('small', { class: 'muted' }, `you put in ${money(monthly * 12 * (65 - a))}`)),
            h('div', { class: 'card', style: { padding: '12px 16px' } }, h('span', { class: 'eyebrow' }, `Start at ${b}`), h('div', { class: 'big-num', style: { fontSize: '24px', color: 'var(--orange)' } }, money(Bv.v)), h('small', { class: 'muted' }, `you put in ${money(monthly * 12 * (65 - b))}`))),
          h('p', { class: 'lead' }, `Waiting ${b - a} years costs about `, B(money(A.v - Bv.v)), ` by age 65.`));
      };
      update();
      const touch = (fn) => (v) => { fn(v); update(); api.open(); };
      return [...intro('Quest 6', 'The cost of waiting',
        'Same monthly amount, same returns. The only difference is when you start. Watch what 10 years does.'),
        h('div', { class: 'grid2' },
          slider({ label: 'Invest per month', min: 50, max: 1000, step: 25, value: monthly, oninput: touch((v) => { monthly = v; }) }),
          slider({ label: 'Yearly return', min: 0.03, max: 0.1, step: 0.005, value: rate, fmt: (v) => (v * 100).toFixed(1) + '%', oninput: touch((v) => { rate = v; }) }),
          slider({ label: 'Early starter age', min: 20, max: 35, step: 1, value: a, fmt: (v) => v, oninput: touch((v) => { a = Math.min(v, b); }) }),
          slider({ label: 'Late starter age', min: 25, max: 50, step: 1, value: b, fmt: (v) => v, oninput: touch((v) => { b = Math.max(v, a); }) })),
        box, txt];
    },
    (api) => [h('span', { class: 'eyebrow' }, 'Optional side quest'), h('h2', {}, '🐍 Build it yourself in Python'),
      h('p', { class: 'lead' }, 'You’re a dev, so here’s the bonus round: a 40-line script that runs this exact simulation and plots it with matplotlib. Tweak it, break it, add fees or inflation.'),
      h('div', { class: 'code' }, '$ pip install matplotlib\n$ python compound_simulator.py --monthly 300 --rate 0.07 --start-a 25 --start-b 35'),
      h('a', { class: 'btn ghost', href: SIDE_QUEST, target: '_blank', rel: 'noopener' }, 'Open compound_simulator.py on GitHub ↗'),
      h('ul', { class: 'keypoints' },
        h('li', {}, 'Challenge 1: add a 0.25% yearly fee (like an ETF’s MER) and see how much it eats over 40 years.'),
        h('li', {}, 'Challenge 2: show the result in today’s dollars using 2.5% inflation.'),
        h('li', {}, 'Challenge 3: add a loan amortization table (Branch 2 will use it).')),
      wordBank(api, [['Time in the market', 'How long your money stays invested. Usually matters more than picking the perfect moment.']])],
  ],
};

// ---------------------------------------------------------------------------
// 1.4.7 Boss quiz
// ---------------------------------------------------------------------------
const boss = bossQuiz({
  id: '1.4.7', title: 'Boss quiz: Time Bender', badgeName: 'Time Bender', perfect: ['time-flawless', 'Chrono Master'],
  takeaway: 'Module 1.4 cleared, and with it all of Foundations. You now think in snowballs, doubling times and real returns.',
  questions: [
    { q: 'Mei puts $2,000 in at 5% for 10 years. About how much more does compound interest give her than simple interest?',
      options: ['$0', 'About $258', 'About $1,000'], answer: 1,
      explain: 'Simple: 2,000 + (2,000 × 5% × 10) = $3,000. Compound: 2,000 × 1.05¹⁰ ≈ $3,258. Difference ≈ $258, and it grows faster every year after.' },
    { q: 'Jonah, 25, has $10,000 in an index fund in his TFSA averaging 8%. Using the Rule of 72, about how much at 61 if he never adds a cent?',
      options: ['$40,000', '$80,000', '$160,000'], answer: 2,
      explain: '72 ÷ 8 = 9 years to double. 25 → 34 → 43 → 52 → 61 is four doubles: $10k → 20 → 40 → 80 → $160k. (Exact math: ≈ $159.7k.)' },
    { q: 'A credit card charges 19.99% APR, compounded monthly. What’s the effective yearly rate?',
      options: ['19.99%', 'About 21.9%', 'About 40%'], answer: 1,
      explain: '(1 + 0.1999 ÷ 12)¹² − 1 ≈ 21.9%. The sticker rate undersells it. Carrying a balance is expensive.' },
    { q: 'You want your money to double in 6 years. Roughly what return do you need?',
      options: ['6%', '12%', '18%'], answer: 1,
      explain: '72 ÷ 6 = 12%. That’s a high bar. Most balanced long-term portfolios aim lower, so doubling usually takes 9–12 years.' },
    { q: 'You win a contest: $5,000 now or $5,500 in 2 years. You could earn 4% a year in a HISA. Which should you take?',
      options: ['$5,000 now', '$5,500 in 2 years', 'No difference'], answer: 1,
      explain: '$5,000 × 1.04² = $5,408, which is less than $5,500. Here, waiting actually wins (by about $92). Always run the numbers.' },
    { q: 'Your investments returned 6% this year and inflation was 4%. Real return?',
      options: ['About 2%', '10%', '6%'], answer: 0,
      explain: '6% − 4% ≈ 2% (exactly 1.06 ÷ 1.04 − 1 ≈ 1.9%). Your buying power grew, just not as much as the app suggests.' },
    { q: 'Ava invests $200/month from 25 to 35, then stops. Ben invests $200/month from 35 to 65. Both earn 7%. Who has more at 65?',
      options: ['Ben, he invested 3× as much', 'Ava, about $281k vs Ben’s $244k', 'They tie'], answer: 1,
      explain: 'Ava put in $24k, Ben $72k. But Ava’s money had 30 extra years to snowball: ≈ $281k vs ≈ $244k. Starting early is the strongest move you have.' },
    { q: 'Which matters most for compound growth, for someone who’s 23?',
      options: ['Picking the perfect stock', 'Time: starting early and staying invested', 'Checking the app every day'], answer: 1,
      explain: 'Compounding needs time more than anything. You can’t buy back years, but you have a lot of them right now.' },
  ],
});

export const lessons = [compound, rule72, apr, tvm, real, startEarly, boss];

export function preview() {
  const s = h('svg', { viewBox: '0 0 190 116', width: '100%', height: '100%', 'aria-hidden': 'true' });
  s.append(h('path', { d: 'M14 100 C 70 98, 120 80, 176 14', fill: 'none', stroke: '#15803d', 'stroke-width': 4 }),
    h('path', { d: 'M14 100 L176 64', fill: 'none', stroke: '#9a9a95', 'stroke-width': 3, 'stroke-dasharray': '6 5' }),
    h('circle', { cx: 176, cy: 14, r: 7, fill: '#15803d' }));
  return s;
}
