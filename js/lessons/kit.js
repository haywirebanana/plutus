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
export const binRow = (bins) => h('div', { class: 'bins', style: { '--cols': bins.length } },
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
      cardBox, h('div', { class: 'bins', style: { '--cols': cfg.bins.length } }, binEls),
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
const compact = (v) => (Math.abs(v) >= 1e6 ? '$' + (v / 1e6).toFixed(1) + 'M' : Math.abs(v) >= 1e4 ? '$' + Math.round(v / 1e3) + 'k' : money(v));
export function lineChart(series, { w = 520, h: H = 240, yFmt = compact, xLabel = (i) => i } = {}) {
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

// ===========================================================================
// v4 builders: most quests are content + one interactive + a check question.
// ===========================================================================
export const segmented = (opts, value, onpick) => {
  const seg = h('div', { class: 'seg', role: 'group' });
  opts.forEach(([v, label]) => {
    const b = h('button', { type: 'button', class: v === value ? 'on' : '', onclick: () => { [...seg.children].forEach((x) => x.classList.toggle('on', x === b)); onpick(v); } }, label);
    seg.append(b);
  });
  return seg;
};

// A standard quest. The first step is the explainer; then `play` steps; then check questions.
// visual: a Node or () => Node shown under the lead.
// Deep-dive content, registered by id from the deepN.js files (imported before the lessons).
export const DEEP = {};
export const deep = (map) => Object.assign(DEEP, map);
// Blocks: string/array = paragraph · { ex: [[label, value], ...], title } = worked example · { tip } = side note · { list: [...] } · Node
function renderBlock(b) {
  if (b instanceof Node) return b;
  if (typeof b === 'string' || Array.isArray(b)) return h('p', { class: 'body' }, b);
  if (b.ex) return h('div', { class: 'worked' }, b.title ? h('strong', {}, b.title) : null,
    h('div', { class: 'wrows' }, b.ex.map(([k, v, cls]) => h('div', { class: 'wrow ' + (cls || '') }, h('span', {}, k), h('span', {}, v)))));
  if (b.tip) return h('div', { class: 'tipbox' }, h('strong', {}, b.label || 'Good to know: '), b.tip);
  if (b.list) return h('ul', { class: 'keypoints' }, b.list.map((x) => h('li', {}, x)));
  return null;
}
const deepSteps = (id) => [].concat(DEEP[id] || []).map((d) => () => [h('span', { class: 'eyebrow' }, d.eyebrow || 'Up close'), h('h2', {}, d.title), ...d.body.map(renderBlock)]);

export function quest({ id, title, kind = 'lesson', format, level = 'Beginner', minutes = 5, xp = 30, takeaway, heading, lead, visual, analogy: an, points, words, play = [], check = [] }) {
  const n = +id.split('.').pop();
  const extra = deepSteps(id);
  minutes += extra.length * 2;
  return {
    id, title, kind, format, level, minutes, xp, takeaway,
    steps: [
      (api) => [...intro('Quest ' + n, heading || title, lead),
        visual ? (typeof visual === 'function' ? visual(api) : visual) : null,
        an ? analogyBox(an[0], an[1]) : null,
        points ? h('ul', { class: 'keypoints' }, points.map((p) => h('li', {}, p))) : null,
        words ? wordBankFn(api, words) : null].filter(Boolean),
      ...extra,
      ...[].concat(play),
      ...check.map(ask),
    ],
  };
}
import { analogy as analogyBox } from '../ui.js';
import { wordBank as wordBankFn } from '../tools.js';

// Sliders / pickers that redraw a view. controls: [{ key, label, min, max, step, value, fmt } | { key, label, options: [[v, label]], value }]
export function calcStep({ eyebrow = 'Try it', title, help, controls, view, need = 2, after }) {
  return (api) => {
    const v = Object.fromEntries(controls.map((c) => [c.key, c.value]));
    let touched = 0;
    const out = h('div', { class: 'stack' });
    const draw = () => out.replaceChildren(...[].concat(view(v)).filter(Boolean));
    const bump = () => { draw(); if (++touched >= need) api.open(); };
    if (need > 0) api.gate('Play with the controls');
    const ctrls = controls.map((c) => c.options
      ? h('div', { class: 'control' }, h('label', {}, c.label), segmented(c.options, c.value, (x) => { v[c.key] = x; bump(); }))
      : slider({ label: c.label, min: c.min, max: c.max, step: c.step, value: c.value, fmt: c.fmt || money, oninput: (x) => { v[c.key] = x; bump(); } }));
    draw();
    return [h('span', { class: 'eyebrow' }, eyebrow), h('h2', {}, title), help ? h('p', { class: 'muted' }, help) : null,
      h('div', { class: 'two-col', style: { alignItems: 'start' } }, h('div', { class: 'stack' }, ctrls), out), after || null].filter(Boolean);
  };
}

// True/false lightning round, built on the sort game.
export const tfStep = ({ title = 'True or false?', cards, badge }) => sortStep({
  title, prompt: 'True or false?', badge, help: 'Read it, pick a side, lock it in.',
  cards: cards.map(([what, t, why]) => ({ what, a: t ? 't' : 'f', why })),
  bins: [{ k: 't', name: 'True', hint: 'Facts', color: '#15803d', hl: '#effaf3' }, { k: 'f', name: 'False', hint: 'Myth', color: '#c2410c', hl: '#fff4ed' }],
});

// Put the steps in order. items: correct order. Tap to add; undo/reset.
export function orderStep({ title, help = 'Tap the cards in the right order.', items, why }) {
  return (api) => {
    api.gate('Put them all in order');
    const deck = [...items.keys()].sort(() => Math.random() - 0.5);
    const picked = [];
    const pool = h('div', { class: 'chips' }), seq = h('ol', { class: 'order-seq' }), fb = h('div');
    const check = h('button', { class: 'btn', type: 'button', disabled: true, onclick: () => grade() }, 'Check order');
    const reset = h('button', { class: 'btn ghost', type: 'button', onclick: () => { picked.length = 0; fb.replaceChildren(); draw(); } }, 'Reset');
    function draw() {
      pool.replaceChildren(...deck.filter((i) => !picked.includes(i)).map((i) => h('button', { class: 'chip', type: 'button', onclick: () => { picked.push(i); draw(); } }, items[i])));
      seq.replaceChildren(...picked.map((i) => h('li', {}, items[i])));
      check.disabled = picked.length !== items.length;
    }
    function grade() {
      const right = picked.filter((i, k) => i === k).length;
      [...seq.children].forEach((li, k) => li.classList.add(picked[k] === k ? 'ok' : 'no'));
      fb.replaceChildren(h('div', { class: 'feedback ' + (right === items.length ? 'good' : 'bad') },
        h('strong', {}, right === items.length ? 'Perfect order. ' : `${right} of ${items.length} in the right spot. `),
        'The right order: ', items.join(' → '), '. ', why || ''));
      check.disabled = true; reset.disabled = true; pool.replaceChildren();
      api.setScore(Math.max(0.4, right / items.length)); api.open();
    }
    draw();
    return [h('span', { class: 'eyebrow' }, 'Order up'), h('h2', {}, title), h('p', { class: 'muted' }, help), pool, seq,
      h('div', { class: 'row', style: { justifyContent: 'flex-end' } }, reset, check), fb];
  };
}

// Horizontal bars. rows: [{ label, value, color, note }]
export function bars(rows, { fmt = money, max } = {}) {
  const m = max || Math.max(1, ...rows.map((r) => Math.abs(r.value)));
  return h('div', { class: 'hbars' }, rows.map((r) => h('div', { class: 'hbar' },
    h('span', { class: 'hl' }, r.label),
    h('div', { class: 'ht' }, h('div', { class: 'hf', style: { width: Math.max(1, Math.abs(r.value) / m * 100) + '%', background: r.color || 'var(--blue)' } })),
    h('span', { class: 'hv' }, fmt(r.value), r.note ? h('small', {}, ' ' + r.note) : null))));
}

// One bar split into coloured parts. parts: [{ label, value, color }]
export function stackBar(parts, { fmt = money } = {}) {
  const tot = parts.reduce((s, p) => s + Math.max(0, p.value), 0) || 1;
  return h('div', { class: 'stack', style: { gap: '8px' } },
    h('div', { class: 'sbar' }, parts.map((p) => h('div', { style: { width: Math.max(0, p.value) / tot * 100 + '%', background: p.color }, title: p.label }))),
    h('div', { class: 'pills' }, parts.map((p) => h('span', { class: 'legend' }, h('i', { style: { background: p.color } }), `${p.label}: ${fmt(p.value)}`))));
}

// A left-to-right pipeline of boxes. steps: strings or [title, sub]
export const flow = (steps) => h('div', { class: 'flow' }, steps.map((s, i) => [i ? h('span', { class: 'arrow', 'aria-hidden': 'true' }, '→') : null,
  h('div', { class: 'fbox', style: { animationDelay: i * 150 + 'ms' } }, h('strong', {}, [].concat(s)[0]), [].concat(s)[1] ? h('small', {}, [].concat(s)[1]) : null)]));

// A simple table. rows: arrays of cells.
export const table = (head, rows) => h('table', { class: 'tbl' }, h('thead', {}, h('tr', {}, head.map((c) => h('th', {}, c)))),
  h('tbody', {}, rows.map((r) => h('tr', {}, r.map((c) => h('td', {}, c))))));

// Generic hub preview: an emblem with a big glyph and a caption.
export const emblem = (glyph, caption, color = '#2563eb') => () => h('div', { class: 'emblem', style: { '--c': color } },
  h('div', { class: 'glyph' }, glyph), h('small', {}, caption));

// Monthly loan payment (annuity). rate = yearly %, n = months.
export const payment = (P, rate, n) => { const r = rate / 1200; return r ? P * r / (1 - (1 + r) ** -n) : P / n; };
export const fmtPct = (v) => (Math.round(v * 100) / 100) + '%';
export const years = (v) => v + (v === 1 ? ' year' : ' years');
