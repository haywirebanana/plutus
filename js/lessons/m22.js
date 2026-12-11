// Module 2.2 · Credit scores in Canada
import { h, B, quest, calcStep, sortStep, tfStep, orderStep, bossQuiz, stackBar, emblem, award, ask } from './kit.js';

const gaugeColor = (s) => (s >= 760 ? '#15803d' : s >= 700 ? '#65a30d' : s >= 650 ? '#d4a017' : s >= 560 ? '#ea580c' : '#b91c1c');
const label = (s) => (s >= 760 ? 'Excellent' : s >= 700 ? 'Very good' : s >= 650 ? 'Good' : s >= 560 ? 'Fair' : 'Poor');
export function gauge(score) {
  const a = Math.PI * (1 - (score - 300) / 600);
  const x = 100 + 80 * Math.cos(a), y = 100 - 80 * Math.sin(a);
  return h('svg', { viewBox: '0 0 200 120', width: '100%', style: { maxWidth: '280px', display: 'block', margin: '0 auto' }, role: 'img', 'aria-label': `Score ${score}` },
    h('path', { d: 'M20 100 A80 80 0 0 1 180 100', fill: 'none', stroke: '#ecebe6', 'stroke-width': 16, 'stroke-linecap': 'round' }),
    h('path', { d: `M20 100 A80 80 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`, fill: 'none', stroke: gaugeColor(score), 'stroke-width': 16, 'stroke-linecap': 'round' }),
    h('text', { x: 100, y: 92, 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 700, fill: '#1c1c1a' }, Math.round(score)),
    h('text', { x: 100, y: 112, 'text-anchor': 'middle', 'font-size': 12, fill: '#5c5c58' }, label(score)));
}

const report = quest({
  id: '2.2.1', title: 'Your credit report and the 300–900 score', format: 'Score-pie animation', minutes: 5,
  takeaway: 'Equifax and TransUnion keep your credit report. Your score (300 to 900) is mostly about paying on time and not maxing out your cards.',
  lead: ['Lenders want to know: if we lend you money, will you pay it back? Your ', B('credit report'), ' is your history. Your ', B('credit score'), ' is the one-number summary.'],
  visual: () => h('div', { class: 'stack' }, gauge(742),
    stackBar([
      { label: 'Payment history', value: 35, color: '#1d4ed8' }, { label: 'Utilization', value: 30, color: '#c2410c' },
      { label: 'History length', value: 15, color: '#15803d' }, { label: 'Credit mix', value: 10, color: '#7c3aed' }, { label: 'New credit', value: 10, color: '#d4a017' }], { fmt: (v) => v + '%' }),
    h('p', { class: 'mini' }, 'Rough weights. The bureaus don’t publish the exact recipe, but this is the widely used model.')),
  analogy: ['Your credit report is your match history. Your score is your rank.', 'One bad game doesn’t tank you, but a pattern does. And a brand-new account has no rank yet, not a bad one.'],
  points: [
    ['Canada has two bureaus: ', B('Equifax'), ' and ', B('TransUnion'), '. They can show slightly different scores.'],
    ['Scores run ', B('300 to 900'), '. Around 660+ is usually “good”, 760+ is excellent.'],
    ['Your bank, phone company and landlord might check it. So can employers in some cases, with your permission.'],
  ],
  words: [['Credit report', 'Your borrowing history kept by Equifax and TransUnion: accounts, balances, payments and inquiries.'], ['Credit score', 'A 300 to 900 number that sums up how risky you look to lenders.']],
  check: [
    { q: 'Which ingredient matters most for your score?', options: ['How many cards you have', 'Paying on time (payment history)', 'Your income'], answer: 1, explain: 'Payment history is the biggest slice. Income isn’t even on your credit report.' },
  ],
});

const utilization = quest({
  id: '2.2.2', title: 'Utilization: why staying under 30% matters', kind: 'game', format: 'Slider game', level: 'Intermediate', minutes: 5, xp: 35,
  takeaway: 'Keep your reported balance under 30% of your limit, ideally under 10%. Paying before the statement date lowers what gets reported.',
  lead: [B('Utilization'), ' = how much of your credit limit you’re using. Lenders read high utilization as “this person might be stretched”.'],
  analogy: ['It’s your mana bar.', 'Running at 90% all the time makes lenders nervous you’re one spell from empty. Sitting under 30% says you’ve got room.'],
  points: [
    ['Utilization = balance ÷ limit. $600 on a $2,000 limit = 30%.'],
    ['The balance usually gets reported on your ', B('statement date'), '. Pay some before then and the reported number drops, even if you pay in full every month.'],
    ['It has no memory: fix it this month and your score can bounce back next month.'],
  ],
  words: [['Credit utilization', 'Your card balances divided by your credit limits. Under 30% is good; under 10% is great.']],
  play: calcStep({
    title: 'Move the balance, watch the score', help: 'A toy model: only utilization changes here.',
    controls: [
      { key: 'lim', label: 'Credit limit', min: 500, max: 10000, step: 250, value: 3000 },
      { key: 'bal', label: 'Balance on statement date', min: 0, max: 10000, step: 50, value: 1800 },
    ],
    view: (v) => {
      const u = Math.min(1, v.bal / v.lim);
      const score = Math.round(800 - (u <= 0.01 ? 15 : u <= 0.1 ? 0 : u <= 0.3 ? (u - 0.1) * 150 : 30 + (u - 0.3) * 260));
      return [gauge(score), h('div', { class: 'big-num small', style: { textAlign: 'center', color: gaugeColor(score) } }, Math.round(u * 100) + '% used'),
        h('p', { class: 'mini', style: { textAlign: 'center' } }, u > 0.3 ? 'Over 30%: pay some down before the statement date.' : u > 0.1 ? 'Under 30%: solid.' : u > 0.01 ? 'Under 10%: the sweet spot.' : 'Almost zero: fine, but a tiny bit of use shows you’re active.')];
    },
  }),
  check: [{ q: 'You always pay in full, but your $1,400 spend is reported on a $1,500 limit. What helps your score most?', options: ['Pay part of it before the statement date, or ask for a higher limit', 'Stop using the card for a year', 'Pay only the minimum'], answer: 0, explain: '93% reported utilization looks maxed out, even if you pay in full later. Pay early or raise the limit.' }],
});

const inquiries = quest({
  id: '2.2.3', title: 'Inquiries, credit age and closing old cards', kind: 'game', format: 'True/false lightning round', level: 'Intermediate', minutes: 5, xp: 35,
  takeaway: 'Checking your own score never hurts. Hard inquiries do, a little. Keep your oldest no-fee card open to keep your history long.',
  lead: ['A few rules people get wrong all the time. Learn them and you’ll know more than most adults.'],
  points: [
    [B('Soft inquiry'), ': you checking your own score, or pre-approval offers. No effect.'],
    [B('Hard inquiry'), ': you apply for credit and the lender pulls your file. Small dip, fades over time. Stays on your report for about 3 years in Canada.'],
    [B('Credit age'), ': older accounts help. Closing your oldest card can shorten your history and cut your total limit.'],
  ],
  words: [['Hard inquiry', 'A lender checking your credit because you applied. Can dip your score slightly.'], ['Soft inquiry', 'A credit check that doesn’t affect your score, like checking your own.']],
  play: tfStep({ badge: ['myth-buster', 'Myth Buster'], cards: [
    ['Checking your own credit score lowers it.', false, 'Checking yourself is a soft inquiry. Check as often as you like.'],
    ['Applying for 5 cards in a month can hurt your score.', true, 'Each application is a hard inquiry, and lots at once look like desperation.'],
    ['Closing your oldest no-fee card can lower your score.', true, 'You lose its age and its limit, so utilization goes up.'],
    ['Your income is part of your credit score.', false, 'Income isn’t on your credit report at all.'],
    ['Paying your phone bill late can show up on your report.', true, 'If it goes to collections, it absolutely can.'],
    ['Debit card use builds your credit score.', false, 'Debit is your own money. Nothing gets reported.'],
    ['Rate shopping for a mortgage over a short window counts mostly as one inquiry.', true, 'Scoring models usually group similar loan inquiries made close together.'],
  ] }),
  check: [],
});

const fromScratch = quest({
  id: '2.2.4', title: 'Checking your report and building credit from scratch', format: 'Walkthrough + order game', minutes: 5,
  takeaway: 'Get your free reports from Equifax and TransUnion, dispute mistakes, and build credit with one card on autopay for the full balance.',
  lead: ['You can get your credit report ', B('free'), ' straight from Equifax and TransUnion. Many banking apps also show a score. Check it once or twice a year and dispute anything wrong.'],
  points: [
    ['See an account you don’t recognize? Could be a mistake or fraud. Dispute it with the bureau online.'],
    ['No history yet? Start with one simple card (a student card, or a ', B('secured card'), ' where your deposit is the limit).'],
    ['Put one small bill on it, autopay the full statement balance, repeat for 6 to 12 months.'],
  ],
  words: [['Secured credit card', 'A card backed by your own deposit, which becomes your limit. Great for building credit from zero.']],
  play: orderStep({ title: 'Build credit from zero', items: ['Get a simple no-fee or secured card', 'Put one small recurring bill on it', 'Set autopay for the full statement balance', 'Keep utilization low', 'Check your report after 6–12 months'], why: 'Most people with excellent scores did exactly this for a few years.' }),
  check: [{ q: 'You find a cell phone account on your report that you never opened. Best move?', options: ['Ignore it, it’ll fall off', 'Dispute it with the bureau and check for identity theft', 'Pay it to be safe'], answer: 1, explain: 'Dispute it and treat it as possible fraud. Consider a fraud alert on your file.' }],
});

// 24-month score simulator: eight decisions, each spanning three months.
const ROUNDS = [
  { t: 'Month 1: you get your first card, $2,000 limit.', o: [['Put your phone bill on it and autopay in full', 30], ['Use it for everything and pay what you can', -20], ['Leave it in a drawer unused', 0]] },
  { t: 'Month 4: a store offers 15% off if you open their card today.', o: [['Skip it', 5], ['Open it for the discount', -15]] },
  { t: 'Month 7: a $900 car repair.', o: [['Pay from your emergency fund', 20], ['Put it on the card and pay it off over 3 months', -10], ['Put it on the card, miss a payment', -60]] },
  { t: 'Month 10: your bank offers a limit increase to $4,000.', o: [['Accept, but keep spending the same', 20], ['Accept and spend more', -15], ['Decline', 0]] },
  { t: 'Month 13: you want to check your score.', o: [['Check it free with a bureau', 5], ['Don’t check, scared it’ll drop', 0]] },
  { t: 'Month 16: you’re tired of your first card.', o: [['Keep it open, it’s no-fee', 15], ['Close it', -20]] },
  { t: 'Month 19: you forget a payment, 10 days late.', o: [['Pay right away and call the bank', -5], ['Wait until next month', -45]] },
  { t: 'Month 22: you’re shopping for a car loan.', o: [['Compare 3 lenders in one week', -5], ['Apply at 6 places over 4 months', -30]] },
];
const scoreSim = {
  id: '2.2.5', title: 'Score simulator: 24 months of choices', kind: 'game', format: 'Decision game', level: 'Advanced', minutes: 6, xp: 40,
  takeaway: 'Good credit is mostly boring habits: autopay, low balances, few applications, and keeping old cards open.',
  steps: [
    (api) => {
      api.gate('Play all 8 rounds');
      let r = 0, score = 680; const log = h('div', { class: 'history' });
      const box = h('div', { class: 'stack' });
      function draw() {
        if (r >= ROUNDS.length) {
          box.replaceChildren(gauge(score), h('p', { class: 'lead', style: { textAlign: 'center' } }, score >= 760 ? 'Excellent. You’d qualify for the best rates.' : score >= 700 ? 'Solid. A few choices cost you.' : 'Rough run. Replay and try the choices that keep balances low and payments on time.'),
            h('div', { class: 'row', style: { justifyContent: 'center' } }, h('button', { class: 'btn ghost', type: 'button', onclick: () => { r = 0; score = 680; log.replaceChildren(); draw(); } }, 'Play again')));
          api.setScore(Math.max(0.4, Math.min(1, (score - 560) / 200)));
          if (score >= 760) award('score-climber', 'Score Climber');
          api.open(); return;
        }
        const R = ROUNDS[r];
        box.replaceChildren(gauge(score), h('span', { class: 'eyebrow' }, `Round ${r + 1} of ${ROUNDS.length}`), h('h2', {}, R.t),
          h('div', { class: 'options' }, R.o.map(([txt, d]) => h('button', { class: 'opt', type: 'button', onclick: () => {
            score = Math.max(300, Math.min(900, score + d));
            log.prepend(h('div', { class: 'hist-item ' + (d >= 0 ? 'ok' : 'no') }, h('span', { class: 'mark' }, d >= 0 ? `+${d}` : d), h('span', {}, txt)));
            r++; draw();
          } }, txt))));
      }
      draw();
      return [h('span', { class: 'eyebrow' }, 'Start: 680, thin file'), h('h2', {}, 'Grow your score over 2 years'), box, h('span', { class: 'eyebrow' }, 'Your moves'), log];
    },
    ask({ q: 'Which single habit does the most for your score?', options: ['Checking your score monthly', 'Never missing a payment', 'Having lots of cards'], answer: 1, explain: 'Payment history is the biggest ingredient. Autopay makes it automatic.' }),
  ],
};

const boss = bossQuiz({
  id: '2.2.6', title: 'Boss: Credit Climber', badgeName: 'Credit Climber',
  takeaway: 'Pay on time, keep utilization low, apply rarely, keep old cards, and check your report for errors.',
  questions: [
    { q: 'What range do Canadian credit scores use?', options: ['0–100', '300–900', '300–850'], answer: 1, explain: 'Canada uses 300 to 900.' },
    { q: 'Ava has a $5,000 limit and a $2,100 statement balance. Her utilization?', options: ['21%', '42%', '58%'], answer: 1, explain: '$2,100 ÷ $5,000 = 42%. Over the 30% comfort line.' },
    { q: 'Which one does NOT affect your credit score?', options: ['A missed loan payment', 'Checking your own score', 'Opening three cards this month'], answer: 1, explain: 'Checking your own score is a soft inquiry.' },
    { q: 'Noah wants to close his oldest card (no fee) because he never uses it. Smart?', options: ['Yes, fewer cards is always better', 'Probably not, it keeps his history long and his total limit high', 'Only if he has a mortgage'], answer: 1, explain: 'Keeping it open (maybe with one small charge a few months a year) helps age and utilization.' },
    { q: 'Which is a good first card for someone with no credit history?', options: ['A secured card', 'A premium travel card with a $599 fee', 'A payday loan'], answer: 0, explain: 'A secured or basic student card is the usual starting point.' },
    { q: 'Where can you get your credit report for free?', options: ['Only by paying a lawyer', 'Directly from Equifax and TransUnion', 'From the CRA'], answer: 1, explain: 'Both bureaus offer free access to your own report.' },
    { q: 'You pay in full every month but your score shows 85% utilization. Why?', options: ['A glitch', 'Your balance is reported on the statement date, before you pay', 'Paying in full is bad'], answer: 1, explain: 'Pay part of it before the statement date and the reported balance drops.' },
    { q: 'Biggest ingredient in your score?', options: ['Payment history', 'Credit mix', 'Your age'], answer: 0, explain: 'Paying on time is roughly a third of the score.' },
  ],
});

export const module = {
  id: '2.2', name: 'Credit scores in Canada', blurb: 'Equifax, TransUnion, utilization, simulator', badge: 'Credit Climber', badgeId: 'credit-climber', icon: 'gauge',
  about: 'Figure out what goes into your score, bust the myths, and play 24 months of choices to see what really moves it.',
  preview: () => h('div', { class: 'emblem' }, gauge(742)), lessons: [report, utilization, inquiries, fromScratch, scoreSim, boss],
};
