// Module 1.3 · Safety nets
import { h, money, B, intro, analogy, wordBank, slider, sortStep, ask, bossQuiz, binRow } from './kit.js';

// ---------------------------------------------------------------------------
// 1.3.1 Emergency fund
// ---------------------------------------------------------------------------
const efund = {
  id: '1.3.1', title: 'Emergency fund: how much and where', kind: 'lesson', format: 'Potion-stack calculator', level: 'Beginner', minutes: 5, xp: 30,
  takeaway: 'Aim for 3 to 6 months of essential costs, in a high-interest savings account you don’t touch for anything else.',
  steps: [
    (api) => {
      const potions = h('div', { class: 'row', style: { gap: '10px', justifyContent: 'center' } },
        Array.from({ length: 6 }, (_, i) => h('div', { class: 'potion', style: { animationDelay: i * 120 + 'ms' } }, h('div', { class: 'liquid' }), h('span', {}, `M${i + 1}`))));
      return [...intro('Quest 1', 'Your health-potion stack',
        ['An ', B('emergency fund'), ' is cash set aside for real emergencies: losing your job, a big repair, a medical thing. The usual target is ', B('3 to 6 months'), ' of essential costs.']),
        potions,
        analogy('It’s your stack of health potions.', 'You don’t drink them for fun. You hold them so one bad fight doesn’t end the run. No potions, and every surprise goes straight on a credit card at 20%.'),
        h('ul', { class: 'keypoints' },
          h('li', {}, B('Essential costs'), ' = rent, food, bills, transport, minimum payments. Not Netflix.'),
          h('li', {}, 'Keep it ', B('separate'), ' from chequing so you don’t “accidentally” spend it.'),
          h('li', {}, 'Start with a mini goal: ', B('$1,000'), '. Then build to one month, then three.')),
        wordBank(api, [
          ['Emergency fund', 'Cash saved for true emergencies, usually 3–6 months of essential costs.'],
          ['Essential costs', 'What you must pay each month to live: housing, food, bills, transport, minimum payments.'],
        ])];
    },
    (api) => {
      api.gate('Play with the sliders');
      let need = 2200, save = 300, months = 3; let touched = 0;
      const out = h('div', { class: 'stack' });
      const factors = [
        ['My income is steady (salary, government, union)', -1],
        ['My income swings (commission, gigs, contract)', 2],
        ['Someone depends on my income', 1],
        ['I have a car that’s getting old', 1],
      ];
      const on = new Set([0]);
      const factorBtns = factors.map(([t], i) => {
        const b = h('button', { class: 'item' + (on.has(i) ? ' on' : ''), type: 'button', onclick: () => { on.has(i) ? on.delete(i) : on.add(i); b.classList.toggle('on'); b.querySelector('.box').textContent = on.has(i) ? '✓' : ''; update(); } },
          h('span', { class: 'box' }, on.has(i) ? '✓' : ''), h('span', { class: 'iname' }, t));
        return b;
      });
      function update() {
        months = Math.max(3, Math.min(6, 4 + [...on].reduce((s, i) => s + factors[i][1], 0)));
        const target = need * months;
        const time = Math.ceil(target / save);
        out.replaceChildren(
          h('div', { class: 'big-num' }, `Target: ${money(target)}`),
          h('p', { class: 'lead' }, [`That’s ${months} months × ${money(need)}. At ${money(save)} a month you get there in `, B(time > 24 ? `${Math.round(time / 12 * 10) / 10} years` : `${time} months`), '. First milestone ($1,000) in ', B(Math.ceil(1000 / save) + ' months'), '.']));
        if (++touched > 2) api.open();
      }
      update();
      return [h('span', { class: 'eyebrow' }, 'Your number'), h('h2', {}, 'How big should your stack be?'),
        h('div', { class: 'two-col', style: { alignItems: 'start' } },
          h('div', { class: 'stack' },
            slider({ label: 'Essential costs per month', min: 1200, max: 4000, step: 50, value: need, oninput: (v) => { need = v; update(); } }),
            slider({ label: 'You can save per month', min: 50, max: 1000, step: 25, value: save, oninput: (v) => { save = v; update(); } }),
            h('div', { class: 'items' }, factorBtns)),
          out)];
    },
    ask({
      q: 'Where should your emergency fund live?',
      options: ['In your chequing account, mixed with spending money', 'In a high-interest savings account (HISA), separate from chequing', 'In stocks, so it grows faster'],
      answer: 1,
      explain: 'A HISA is safe, earns some interest, and you can get the money in a day or two. Stocks can drop 30% right when you lose your job. Chequing makes it too easy to spend.',
    }),
  ],
};

// ---------------------------------------------------------------------------
// 1.3.2 Chequing vs savings vs HISA vs TFSA
// ---------------------------------------------------------------------------
const ACCOUNT_CARDS = [
  { what: 'Your paycheque landing and paying daily stuff', a: 'chq', why: 'Chequing is built for money moving in and out. Low or no interest, but unlimited transactions.' },
  { what: 'Your emergency fund', a: 'hisa', why: 'Safe, separate, earns interest, still reachable in a day or two. Some people hold this HISA inside a TFSA so the interest is tax-free.' },
  { what: 'Money for a trip in 5 months', a: 'hisa', why: 'Short-term goals need safety, not growth. A HISA (or a short GIC) is perfect.' },
  { what: 'Saving for retirement 35 years away', a: 'tfsa', why: 'Long-term money should be invested, and a TFSA means the growth is never taxed.' },
  { what: 'Rent money for next week', a: 'chq', why: 'Needs to be ready to go. Leave it in chequing.' },
  { what: 'A house down payment in 6 years, invested', a: 'tfsa', why: 'Long-ish timeline, so investing makes sense, and a TFSA (or FHSA, Branch 4) shelters it from tax.' },
  { what: 'Sinking fund for car insurance in 8 months', a: 'hisa', why: 'Known cost, short timeline. Park it in a HISA and earn a little while you wait.' },
  { what: 'Index ETFs you plan to hold for decades', a: 'tfsa', why: 'Buy them inside a TFSA and you never pay tax on the gains. That’s the cheat code.' },
];
const accounts = {
  id: '1.3.2', title: 'Chequing, savings, HISA and TFSA: which is which', kind: 'game', format: 'Pick-the-account game', level: 'Beginner', minutes: 5, xp: 30,
  takeaway: 'Chequing for flow, HISA for safety, TFSA for long-term growth. Right money, right account.',
  steps: [
    (api) => [...intro('Quest 2', 'Different accounts, different jobs',
      'Your money needs different gear for different missions. Here’s your loadout.'),
      binRow([
        { name: 'Chequing', hint: 'Daily spending. Pay in, bills out. Little or no interest.', color: '#1c1c1a' },
        { name: 'HISA', hint: 'High-interest savings. Safe, separate, earns interest. For emergencies and short goals.', color: '#15803d' },
        { name: 'TFSA (investing)', hint: 'A tax-free “wrapper.” Hold investments inside and gains are never taxed. For long-term.', color: '#2563eb' },
      ]),
      analogy('Think inventory slots.', 'Chequing is your hotbar: stuff you use constantly. A HISA is your backpack: safe, close by. A TFSA is your bank vault with a tax shield: long-term loot that keeps growing.'),
      h('p', { class: 'muted' }, 'A TFSA isn’t an investment by itself. It’s a container. You can hold cash, a HISA, GICs or ETFs inside it. On Wealthsimple, for example, you pick the account type (TFSA) and then what to hold in it. Branch 4 goes deep on this.'),
      wordBank(api, [
        ['Chequing account', 'An account for daily money in and out. Little or no interest.'],
        ['HISA', 'High-interest savings account. Safe money that earns interest.'],
        ['TFSA', 'Tax-Free Savings Account. A container where growth and withdrawals are tax-free.'],
        ['GIC', 'Guaranteed Investment Certificate. You lock money up for a set time for a guaranteed rate.'],
      ])],
    sortStep({ title: 'Pick the account', prompt: 'Where should this money live?', cards: ACCOUNT_CARDS,
      bins: [{ k: 'chq', name: 'Chequing', hint: 'Daily flow', color: '#1c1c1a', hl: '#f3f2ee' }, { k: 'hisa', name: 'HISA', hint: 'Safe + short-term', color: '#15803d', hl: '#ecf8f0' }, { k: 'tfsa', name: 'TFSA (invested)', hint: 'Long-term growth', color: '#2563eb', hl: '#eef3fe' }] }),
  ],
};

// ---------------------------------------------------------------------------
// 1.3.3 CDIC and CIPF
// ---------------------------------------------------------------------------
const PROTECT_CARDS = [
  { what: '$8,000 in a chequing account at a big bank', a: 'cdic', why: 'Bank deposits are CDIC-covered up to $100,000 per category, per bank.' },
  { what: 'A 2-year GIC at a bank', a: 'cdic', why: 'GICs at member institutions count as eligible deposits.' },
  { what: 'Cash in a TFSA savings account at a bank', a: 'cdic', why: 'TFSA deposits are their own category, with their own $100,000 of coverage.' },
  { what: 'ETFs in your Wealthsimple TFSA, if Wealthsimple itself went bankrupt', a: 'cipf', why: 'CIPF steps in if an investment firm fails and your stuff is missing, up to $1M per account category.' },
  { what: 'Your ETFs dropping 25% in a market crash', a: 'none', why: 'Nobody protects you from markets going down. That’s investment risk, not firm failure.' },
  { what: 'Bitcoin', a: 'none', why: 'Crypto isn’t covered by CDIC, and CIPF excludes it too.' },
  { what: 'Stocks in a brokerage account, if the broker collapses', a: 'cipf', why: 'Same as ETFs: CIPF covers missing property when a member firm fails.' },
  { what: 'A company you own stock in going bankrupt', a: 'none', why: 'That’s a bad investment, not a failed bank or broker. No coverage.' },
];
const cdic = {
  id: '1.3.3', title: 'CDIC and CIPF: what’s actually protected', kind: 'lesson', format: 'Protected-or-not game', level: 'Intermediate', minutes: 5, xp: 30,
  takeaway: 'CDIC protects bank deposits. CIPF protects your stuff if an investment firm fails. Nothing protects you from markets going down.',
  steps: [
    (api) => [...intro('Quest 3', 'What happens if your bank goes down?',
      ['Two safety nets protect Canadians. ', B('CDIC'), ' covers deposits at member banks. ', B('CIPF'), ' covers investment accounts if the firm holding them fails.']),
      h('div', { class: 'grid2' },
        h('div', { class: 'card', style: { padding: '16px' } }, h('strong', { style: { color: 'var(--green)' } }, 'CDIC: deposit insurance'),
          h('ul', { class: 'keypoints', style: { fontSize: '14px' } },
            h('li', {}, B('$100,000'), ' per category, per member bank (interest included).'),
            h('li', {}, 'Categories include: your own name, joint, TFSA, RRSP, FHSA, RRIF, RESP…'),
            h('li', {}, 'Covers: chequing, savings, GICs.'),
            h('li', {}, 'Doesn’t cover: stocks, ETFs, mutual funds, crypto.'))),
        h('div', { class: 'card', style: { padding: '16px' } }, h('strong', { style: { color: 'var(--blue)' } }, 'CIPF: investor protection'),
          h('ul', { class: 'keypoints', style: { fontSize: '14px' } },
            h('li', {}, 'Kicks in if an investment firm goes ', B('insolvent'), ' and your stuff is missing.'),
            h('li', {}, B('$1 million'), ' per account category (general incl. TFSA/FHSA, retirement, RESP).'),
            h('li', {}, 'Does NOT cover market losses or crypto.')))),
      analogy('It’s server protection, not skill protection.', 'If the game’s servers die and wipe your inventory, you get it restored. If you just lose the fight, that’s on you.'),
      h('p', { class: 'muted', style: { fontSize: '14px' } }, ['🇨🇦 News: Budget 2026 proposed raising CDIC to $250,000 and removing the limit for registered accounts like TFSAs and RRSPs. It isn’t law yet, so $100,000 is still the rule. ', B('Alberta bonus:'), ' deposits at Alberta credit unions are guaranteed 100% by the Credit Union Deposit Guarantee Corporation, not CDIC.']),
      wordBank(api, [
        ['CDIC', 'Canada Deposit Insurance Corporation. Protects bank deposits up to $100k per category if a bank fails.'],
        ['CIPF', 'Canadian Investor Protection Fund. Returns missing investments if a member firm fails. Not market losses.'],
      ])],
    sortStep({ title: 'Who’s got your back?', prompt: 'What protects this?', cards: PROTECT_CARDS,
      bins: [{ k: 'cdic', name: 'CDIC', hint: 'Bank deposits', color: '#15803d', hl: '#ecf8f0' }, { k: 'cipf', name: 'CIPF', hint: 'If your broker fails', color: '#2563eb', hl: '#eef3fe' }, { k: 'none', name: 'Nobody', hint: 'Your risk', color: '#c2410c', hl: '#fdf1ea' }] }),
    ask({
      q: 'Sam has $90,000 in a savings account and $60,000 in a TFSA savings account, both at the same bank. How much is CDIC-covered today?',
      options: ['$100,000 total', '$150,000: both are under $100k in their own category', '$90,000'],
      answer: 1,
      explain: 'Different categories get separate $100,000 limits. $90k (own name) + $60k (TFSA) = all $150k covered.',
    }),
  ],
};

// ---------------------------------------------------------------------------
// 1.3.4 Insurance basics
// ---------------------------------------------------------------------------
const INS_CARDS = [
  { what: 'Car insurance', a: 'insure', why: 'Required by law in Alberta, and one crash can cost more than you’ll earn in years.' },
  { what: 'Tenant insurance (~$20/month)', a: 'insure', why: 'Cheap, covers your stuff and liability if your bathtub floods the unit below. Many leases require it.' },
  { what: 'Extended warranty on $40 earbuds', a: 'self', why: 'Small, affordable loss. Your emergency fund can handle $40.' },
  { what: '$15/month phone protection plan', a: 'self', why: 'That’s $180 a year to protect against a ~$250 repair. Usually better to self-insure with savings.' },
  { what: 'Disability insurance (often through work)', a: 'insure', why: 'Your ability to earn is your biggest asset. If you can’t work for a year, this replaces income.' },
  { what: 'Life insurance when nobody depends on you', a: 'skip', why: 'Life insurance protects people who rely on your income. No dependents yet? Usually not needed.' },
  { what: 'Rental car damage add-on when your credit card already covers it', a: 'skip', why: 'You’d be paying twice. Check your card’s benefits first.' },
  { what: 'Health and dental through your employer', a: 'insure', why: 'Usually cheap or free through work, and dental, drugs and glasses add up fast.' },
];
const insurance = {
  id: '1.3.4', title: 'Insurance basics: what to insure, what to skip', kind: 'game', format: 'Insure-or-not game', level: 'Intermediate', minutes: 5, xp: 30,
  takeaway: 'Insure the big, rare stuff that would wreck you. Cover small stuff yourself with your emergency fund.',
  steps: [
    (api) => {
      const grid = h('div', { class: 'risk-grid' },
        h('div', { class: 'rg-cell', style: { background: '#fdf1ea' } }, h('strong', {}, 'Rare + huge'), h('small', {}, 'House fire, crash, can’t work → INSURE')),
        h('div', { class: 'rg-cell', style: { background: '#fef3c7' } }, h('strong', {}, 'Common + huge'), h('small', {}, 'Avoid it, or insure (often pricey)')),
        h('div', { class: 'rg-cell', style: { background: '#ecf8f0' } }, h('strong', {}, 'Rare + small'), h('small', {}, 'Lost earbuds → self-cover')),
        h('div', { class: 'rg-cell', style: { background: '#eef3fe' } }, h('strong', {}, 'Common + small'), h('small', {}, 'Phone screen → budget for it')));
      return [...intro('Quest 4', 'Insurance = paying to avoid a game-over',
        ['Insurance trades a small, certain cost (the ', B('premium'), ') for protection from a big, uncertain one. The trick is knowing which risks are worth paying for.']),
        grid,
        analogy('It’s like buying a Guardian Angel.', 'You don’t buy it every game. You buy it when dying would lose you the match. Small losses? Just take the hit.'),
        h('p', { class: 'muted', style: { fontSize: '14px' } }, ['🛻 ', B('Alberta heads-up:'), ' starting January 1, 2027, Alberta switches to “Care-First” auto insurance. Injured people get treatment and benefits quickly from their own insurer instead of suing, except in serious cases like drunk driving. Your policy renews into it automatically.']),
        wordBank(api, [
          ['Premium', 'What you pay for insurance, usually monthly or yearly.'],
          ['Deductible', 'The part of a claim you pay yourself before insurance kicks in.'],
          ['Self-insure', 'Covering a risk with your own savings instead of buying insurance.'],
        ])];
    },
    sortStep({ title: 'Insure it or not?', prompt: 'What would you do?', cards: INS_CARDS,
      bins: [{ k: 'insure', name: 'Insure it', hint: 'Big + would hurt', color: '#2563eb', hl: '#eef3fe' }, { k: 'self', name: 'Self-cover', hint: 'Emergency fund handles it', color: '#15803d', hl: '#ecf8f0' }, { k: 'skip', name: 'Skip for now', hint: 'Not needed yet', color: '#a16207', hl: '#fdf4d8' }] }),
    ask({
      q: 'Your car insurance offers a $500 deductible for $140/month or a $1,000 deductible for $125/month. You have a $5,000 emergency fund. Which is usually smarter?',
      options: ['$500 deductible, always', '$1,000 deductible: save $180 a year, and your emergency fund covers the gap', 'Cancel the insurance'],
      answer: 1,
      explain: 'You save $15 × 12 = $180 a year. If you claim, you pay $500 more. With a solid emergency fund, you can take that hit, and most years you never claim.',
    }),
  ],
};

// ---------------------------------------------------------------------------
// 1.3.5 Wills and beneficiaries
// ---------------------------------------------------------------------------
const wills = {
  id: '1.3.5', title: 'Wills and beneficiaries (quick intro)', kind: 'lesson', format: 'Quick read + quiz', level: 'Advanced', minutes: 3, xp: 20,
  takeaway: 'Name beneficiaries on your TFSA and RRSP today. It takes two minutes. Write a will once you own real stuff or have people depending on you.',
  steps: [
    (api) => [...intro('Quest 5', 'The boring stuff that saves your people',
      ['Not fun, but quick. A ', B('will'), ' says who gets your stuff. A ', B('beneficiary'), ' is a person you name directly on an account so it skips the long legal process.']),
      h('ul', { class: 'keypoints' },
        h('li', {}, B('No will in Alberta?'), ' The province’s Wills and Succession Act decides who gets what, using a fixed formula. It might not match what you’d want.'),
        h('li', {}, B('TFSA:'), ' you can name a beneficiary, or a spouse as “successor holder” so the TFSA just continues in their name.'),
        h('li', {}, B('RRSP:'), ' you can name a beneficiary too.'),
        h('li', {}, 'Most apps, Wealthsimple included, let you set beneficiaries in account settings.')),
      analogy('Like setting a party leader before you log off.', 'If you don’t, the game picks someone at random. Takes 10 seconds to choose yourself.'),
      wordBank(api, [
        ['Will', 'A legal document that says who gets your stuff when you die.'],
        ['Beneficiary', 'A person you name on an account to receive it directly.'],
        ['Successor holder', 'A spouse who takes over your TFSA as-is, keeping its tax-free status.'],
      ])],
    ask({
      q: 'You’re 23, single, with a TFSA and no will. What’s the quickest win?',
      options: ['Do nothing until you’re 50', 'Name a beneficiary on your TFSA in your account settings', 'Close your TFSA'],
      answer: 1,
      explain: 'Two minutes in settings and your TFSA goes straight to the person you choose, skipping probate. A full will can come later as life gets more complicated.',
    }),
  ],
};

// ---------------------------------------------------------------------------
// 1.3.6 Boss quiz
// ---------------------------------------------------------------------------
const boss = bossQuiz({
  id: '1.3.6', title: 'Boss quiz: Safety Net Builder', badgeName: 'Safety Net Builder', perfect: ['safety-flawless', 'Untouchable'],
  takeaway: 'Module 1.3 cleared. You know your emergency number, where to keep it, what’s protected, and what to insure. Next: the math of time.',
  questions: [
    { q: 'Rosa’s essentials are $2,600 a month. She’s a freelance designer with lumpy income. What emergency fund target makes sense?',
      options: ['$2,600 (1 month)', 'About $15,600 (6 months)', '$0, she has a credit card'], answer: 1,
      explain: 'Swinging income = aim for the high end. 6 × $2,600 = $15,600. Steady salary folks can lean closer to 3 months.' },
    { q: 'Rosa can save $400 a month. How long to hit her first $1,000 milestone?',
      options: ['2 months', '3 months', '6 months'], answer: 1,
      explain: '$1,000 ÷ $400 = 2.5, so she crosses $1,000 in month 3. Small win first, then keep stacking.' },
    { q: 'Where should money for a wedding in 10 months go?',
      options: ['Chequing', 'A HISA (or a short GIC)', 'Crypto, for growth'], answer: 1,
      explain: 'Short timeline + fixed date = safety first. A HISA earns some interest and the money won’t shrink right before the big day.' },
    { q: 'Ben has $120,000 in one savings account in his own name at one bank. How much is CDIC-protected right now?',
      options: ['$120,000', '$100,000', '$0'], answer: 1,
      explain: 'One category, one bank: $100,000 max today. He could split across banks or categories (like a TFSA) to cover all of it. (Budget 2026 proposed raising it to $250k, but it’s not law yet.)' },
    { q: 'The S&P 500 drops 20% and Ben’s ETFs in his TFSA go down with it. Who covers that loss?',
      options: ['CDIC', 'CIPF', 'Nobody, that’s market risk'], answer: 2,
      explain: 'CIPF only steps in if the firm holding your investments fails. Market drops are part of investing.' },
    { q: 'Which is the best example of “self-insuring”?',
      options: ['Skipping the $8/month gadget protection and keeping an emergency fund instead', 'Driving without car insurance', 'Buying every warranty offered'], answer: 0,
      explain: 'Self-insuring means covering small losses with your own savings. Skipping legally required or catastrophic insurance is just gambling.' },
    { q: 'Jade (24, no kids, renting) is deciding what insurance to buy first. Which pair makes the most sense?',
      options: ['Tenant + whatever disability/health her job offers', 'Whole life insurance + phone protection', 'No insurance at all'], answer: 0,
      explain: 'Tenant insurance is cheap and protects her stuff and liability. Disability protects her income. Life insurance can wait until someone depends on her.' },
    { q: 'Jade dies without a will or any beneficiaries, living in Alberta. Who decides who gets her TFSA?',
      options: ['Her best friend', 'Wealthsimple', 'Alberta’s Wills and Succession Act formula, through the courts'], answer: 2,
      explain: 'Without a will or beneficiary, provincial law decides, and it goes through probate (slow). A named beneficiary skips most of that.' },
  ],
});

export const lessons = [efund, accounts, cdic, insurance, wills, boss];

export function preview() {
  const s = h('svg', { viewBox: '0 0 190 116', width: '100%', height: '100%', 'aria-hidden': 'true' });
  s.append(h('path', { d: 'M95 12 L150 30 V60 C150 86 125 102 95 108 C65 102 40 86 40 60 V30 Z', fill: '#ecf8f0', stroke: '#15803d', 'stroke-width': 3 }),
    h('path', { d: 'M72 60 l16 16 l30 -32', fill: 'none', stroke: '#15803d', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  return s;
}
