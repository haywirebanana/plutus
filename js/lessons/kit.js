// Shared building blocks for quests, so every module looks and plays the same.
// Writing style: short, casual, plain words. Gamer analogies welcome.
import { h, money, question, toast } from '../ui.js';
import * as store from '../store.js';

export { h, money, question };
export { analogy } from '../ui.js';
export { wordBank } from '../tools.js';

export const B = (t) => h('strong', {}, t);
export const intro = (eyebrow, title, lead) => [h('span', { class: 'eyebrow' }, eyebrow), h('h1', {}, title), h('p', { class: 'lead' }, lead)];
export const pct = (n, d = 1) => (Math.round(n * 100 * 10 ** d) / 10 ** d) + '%';

export function award(id, name) {
  if (store.earn(id)) toast('Badge unlocked: ' + name);
}

export const slider = ({ label, min, max, step, value, fmt = money, oninput, id }) => {
  const out = h('span', {}, fmt(value));
  id = id || 'r' + Math.random().toString(36).slice(2, 8);
  const input = h('input', { type: 'range', id, min, max, step, value, oninput: (e) => { out.textContent = fmt(+e.target.value); oninput(+e.target.value); } });
  return h('div', { class: 'control' }, h('label', { for: id }, label, out), input);
};

export const binStyle = (b) => ({ borderColor: b.color, color: b.color, '--hl': b.hl || '#f8faff' });
export const binRow = (bins) => h('div', { class: 'bins', style: { gridTemplateColumns: `repeat(${bins.length}, minmax(0, 1fr))` } },
  bins.map((b) => h('div', { class: 'bin', style: binStyle(b) }, h('strong', {}, b.name), h('small', {}, b.hint))));

// A one-question step that gates "Next" until answered.
export const ask = (item) => (api) => { api.gate('Answer to continue'); return question(item, () => api.open()); };

// Sort-the-cards game: pick a box, lock it in, read why, next card. History below.
// cfg: { title, help, cards: [{ what, a, why }], bins: [{ k, name, hint, color, hl }], badge: [id, name], doneText(right, total) }
export function sortStep(cfg) {
  return (api) => {
    api.gate(`Sort all ${cfg.cards.length} cards`);
    const deck = [...cfg.cards].sort(() => Math.random() - 0.5);
    let i = 0, right = 0, choice = null, answered = false;
    const cardBox = h('div', { style: { display: 'flex', justifyContent: 'center', minHeight: '120px' } });
    const fb = h('div', { style: { minHeight: '56px' } });
    const prog = h('span', { class: 'pill' });
    const hist = h('div', { class: 'history', 'aria-label': 'Your answers so far' });
    const action = h('button', { class: 'btn', type: 'button', disabled: true, onclick: () => (answered ? nextCard() : confirm()) }, 'Pick a box');
    const nameOf = (k) => cfg.bins.find((b) => b.k === k).name;
    const binEls = cfg.bins.map((b) => h('button', { class: 'bin', type: 'button', style: binStyle(b), onclick: () => select(b.k) },
      h('strong', {}, b.name), h('small', {}, b.hint)));
    function select(k) {
      if (answered) return;
      choice = k;
      binEls.forEach((el, j) => el.classList.toggle('sel', cfg.bins[j].k === k));
      action.disabled = false; action.textContent = 'Lock it in';
    }
    function confirm() {
      const card = deck[i];
      const ok = card.a === choice;
      if (ok) right++;
      answered = true;
      binEls.forEach((el, j) => { el.disabled = true; if (cfg.bins[j].k === card.a) el.classList.add('correct'); });
      fb.replaceChildren(h('div', { class: 'feedback ' + (ok ? 'good' : 'bad') }, h('strong', {}, ok ? 'Yep! ' : `Nope: ${nameOf(card.a)}. `), card.why));
      hist.prepend(h('div', { class: 'hist-item ' + (ok ? 'ok' : 'no') }, h('span', { class: 'mark' }, ok ? '✓' : '✗'), h('span', {}, card.what + ' → ' + nameOf(card.a))));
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
          h('p', { class: 'muted' }, cfg.doneText ? cfg.doneText(right, deck.length) : right === deck.length ? 'Clean sweep.' : 'Nice work.')));
        binEls.forEach((b) => (b.disabled = true));
        action.style.display = 'none';
        api.setScore(Math.max(0.4, right / deck.length));
        if (cfg.badge && right === deck.length) award(...cfg.badge);
        api.open();
        return;
      }
      action.disabled = true; action.textContent = 'Pick a box';
      cardBox.replaceChildren(h('div', { class: 'sort-card' }, h('span', { class: 'eyebrow' }, cfg.prompt || 'Which one?'), h('div', { class: 'what', style: { fontSize: deck[i].what.length > 40 ? '19px' : '24px' } }, deck[i].what)));
    }
    show();
    return [h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('h2', {}, cfg.title), prog),
      h('p', { class: 'muted' }, cfg.help || 'Tap a box, then lock it in. You can change your pick until you lock it.'),
      cardBox, h('div', { class: 'bins', style: { gridTemplateColumns: `repeat(${cfg.bins.length}, minmax(0, 1fr))` } }, binEls),
      h('div', { class: 'row', style: { justifyContent: 'flex-end' } }, action), fb,
      h('div', { class: 'stack', style: { gap: '6px' } }, h('span', { class: 'eyebrow' }, 'Your answers'), hist)];
  };
}

// Boss quiz lesson factory.
export function bossQuiz({ id, title, badgeName, perfect, questions, takeaway, minutes = 6, xp = 60 }) {
  const need = Math.ceil(questions.length * 0.75);
  return {
    id, title, kind: 'boss', format: `${questions.length} questions · ${need} to pass`, level: 'Mixed', minutes, xp,
    pass: need / questions.length, questions: questions.length, perfect, takeaway,
    steps: [
      () => [...intro('Boss quiz', badgeName,
        `${questions.length} questions. New people, new numbers. Get ${need} right for the badge, all ${questions.length} for a bonus one. Calculator and dictionary are in the top bar.`),
        h('div', { class: 'pills', style: { justifyContent: 'center' } },
          h('span', { class: 'time-pill' }, `≈ ${minutes} min`), h('span', { class: 'xp-pill' }, `+${xp} XP`), h('span', { class: 'step-pill' }, `${need} / ${questions.length} to pass`))],
      ...questions.map((item, n) => (api) => {
        api.gate('Answer to continue');
        const tally = (api._tally ||= new Array(questions.length).fill(false));
        return [h('span', { class: 'eyebrow' }, `Question ${n + 1} of ${questions.length}`),
          question(item, (ok) => { tally[n] = ok; api.setScore(tally.filter(Boolean).length / questions.length); api.open(); })];
      }),
    ],
  };
}

// Tiny line chart in SVG. series: [{ values: [..], color, label }]
export function lineChart(series, { w = 520, h: H = 240, yFmt = money, xLabel = (i) => i } = {}) {
  const all = series.flatMap((s) => s.values);
  const max = Math.max(1, ...all), n = Math.max(...series.map((s) => s.values.length));
  const px = (i) => 44 + (i / Math.max(1, n - 1)) * (w - 60), py = (v) => H - 28 - (v / max) * (H - 48);
  const svg = h('svg', { viewBox: `0 0 ${w} ${H}`, width: '100%', role: 'img', 'aria-label': series.map((s) => s.label).join(' vs ') });
  [0, 0.5, 1].forEach((f) => svg.append(
    h('line', { x1: 44, x2: w - 16, y1: py(max * f), y2: py(max * f), stroke: '#e6e5df' }),
    h('text', { x: 40, y: py(max * f) + 4, 'text-anchor': 'end', 'font-size': 11, fill: '#5c5c58' }, yFmt(max * f))));
  [0, Math.floor((n - 1) / 2), n - 1].forEach((i) => svg.append(h('text', { x: px(i), y: H - 8, 'text-anchor': 'middle', 'font-size': 11, fill: '#5c5c58' }, xLabel(i))));
  series.forEach((s) => {
    const d = s.values.map((v, i) => `${i ? 'L' : 'M'}${px(i).toFixed(1)} ${py(v).toFixed(1)}`).join(' ');
    svg.append(h('path', { d, fill: 'none', stroke: s.color, 'stroke-width': 3, 'stroke-linejoin': 'round', class: 'draw' }));
    const last = s.values.length - 1;
    svg.append(h('circle', { cx: px(last), cy: py(s.values[last]), r: 4, fill: s.color }));
  });
  return svg;
}
export const legend = (series) => h('div', { class: 'pills' }, series.map((s) => h('span', { class: 'legend' }, h('i', { style: { background: s.color } }), s.label)));
