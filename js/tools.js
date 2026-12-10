// Always-available tools: your personal dictionary and a calculator.
// They open as a side drawer so you never lose your place in a quest.
import { h, toast } from './ui.js';
import * as store from './store.js';
import { findLesson } from './curriculum.js';

const slug = (t) => 'w-' + t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
let here = null; // { id, step, title } of the quest step on screen, or null on the hub
export const setHere = (ctx) => { here = ctx; };

// ---------- word bank (used inside lessons) ----------
// words: [[term, definition], ...]. Each can be saved with one tap.
export function wordBank(api, words) {
  const rows = words.map(([term, def]) => {
    const id = slug(term);
    const btn = h('button', { type: 'button', class: 'save-word', 'aria-label': `Save ${term} to my dictionary` });
    const paint = () => {
      const saved = store.hasWord(id);
      btn.textContent = saved ? '✓ Saved' : '+ Save';
      btn.classList.toggle('saved', saved);
    };
    btn.addEventListener('click', () => {
      if (store.hasWord(id)) { store.removeWord(id); toast(`Removed "${term}"`); }
      else {
        store.saveWord({ id, term, def, src: api.ctx.id, step: api.ctx.step, srcTitle: api.ctx.title });
        toast(`Saved "${term}" to your dictionary`);
        checkCollector();
      }
      paint();
    });
    paint();
    return h('div', { class: 'word' }, h('div', {}, h('strong', {}, term), h('span', {}, ' ' + def)), btn);
  });
  return h('div', { class: 'wordbank' },
    h('div', { class: 'wb-head' }, h('span', { class: 'eyebrow' }, 'Word bank'), h('span', { class: 'muted', style: { fontSize: '12px' } }, 'Saved words live in your Dictionary (top bar)')),
    rows);
}
function checkCollector() {
  const n = Object.values(store.getDict()).filter((w) => !w.deleted).length;
  if (n >= 5 && store.earn('word-collector')) toast('Badge unlocked: Word Collector');
}

// ---------- drawer ----------
const drawer = h('aside', { class: 'drawer', 'aria-hidden': 'true', role: 'dialog', 'aria-label': 'Tools' });
const scrim = h('div', { class: 'scrim', onclick: () => closeDrawer() });
document.body.append(scrim, drawer);
let open = null;
function openDrawer(kind) {
  open = kind;
  drawer.replaceChildren(kind === 'dict' ? dictView() : calcView());
  drawer.classList.add('open'); scrim.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
  setTimeout(() => drawer.querySelector('input')?.focus(), 50);
}
export function closeDrawer() {
  open = null;
  drawer.classList.remove('open'); scrim.classList.remove('open');
  drawer.setAttribute('aria-hidden', 'true');
}
addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) closeDrawer(); });
addEventListener('hashchange', closeDrawer);
const head = (title) => h('div', { class: 'drawer-head' }, h('h2', {}, title), h('button', { type: 'button', class: 'btn ghost small', onclick: closeDrawer }, 'Close'));

// ---------- dictionary ----------
function dictView() {
  const list = h('div', { class: 'dict-list' });
  const search = h('input', { type: 'search', placeholder: 'Search your words', 'aria-label': 'Search your dictionary', oninput: () => paint() });
  const term = h('input', { placeholder: 'Word, e.g. RRSP', 'aria-label': 'Word', required: true });
  const def = h('textarea', { placeholder: 'What it means, in your own words', 'aria-label': 'Definition', rows: 3, required: true });
  const form = h('form', { class: 'dict-add', onsubmit: (e) => {
    e.preventDefault();
    store.saveWord({ term: term.value.trim(), def: def.value.trim(), src: here?.id || null, step: here?.step || 0, srcTitle: here?.title || null, mine: true });
    term.value = ''; def.value = ''; paint(); toast('Added to your dictionary'); checkCollector();
  } },
    h('span', { class: 'eyebrow' }, here ? `Add a word · linked to ${here.id}, step ${here.step + 1}` : 'Add your own word'),
    term, def, h('button', { class: 'btn small', type: 'submit' }, 'Add word'));
  function paint() {
    const q = search.value.trim().toLowerCase();
    const words = Object.values(store.getDict()).filter((w) => !w.deleted && (!q || (w.term + ' ' + w.def).toLowerCase().includes(q)))
      .sort((a, b) => a.term.localeCompare(b.term));
    list.replaceChildren(...(words.length ? words.map((w) => {
      const lesson = w.src && findLesson(w.src)?.lesson;
      return h('div', { class: 'dict-item' },
        h('div', { class: 'row', style: { justifyContent: 'space-between', gap: '8px' } },
          h('strong', {}, w.term),
          h('button', { type: 'button', class: 'linkbtn', 'aria-label': `Delete ${w.term}`, onclick: () => { store.removeWord(w.id); paint(); } }, 'Delete')),
        h('p', {}, w.def),
        lesson ? h('a', { href: `#/l/${w.src}/${w.step || 0}`, class: 'src' }, `From ${w.src} · ${lesson.title} · step ${(w.step || 0) + 1} →`) : null);
    }) : [h('p', { class: 'muted' }, q ? 'No matches.' : 'No words yet. Tap "+ Save" in any word bank, or add your own below.')]));
  }
  paint();
  return h('div', { class: 'stack' }, head('My dictionary'), search, list, form);
}

// ---------- calculator ----------
function calcView() {
  const display = h('input', { class: 'calc-display', inputmode: 'decimal', 'aria-label': 'Calculator input', placeholder: '0', onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); equals(); } } });
  const result = h('div', { class: 'calc-result', 'aria-live': 'polite' });
  const press = (k) => {
    if (k === 'C') { display.value = ''; result.textContent = ''; }
    else if (k === '⌫') display.value = display.value.slice(0, -1);
    else if (k === '=') equals();
    else display.value += k;
    display.focus();
  };
  function equals() {
    const v = evaluate(display.value);
    if (v === null) { result.textContent = 'Hmm, that does not compute.'; return; }
    result.textContent = '= ' + v.toLocaleString('en-CA', { maximumFractionDigits: 4 });
    display.value = String(Math.round(v * 1e6) / 1e6);
  }
  const keys = ['C', '(', ')', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '%', '='];
  return h('div', { class: 'stack' }, head('Calculator'), display, result,
    h('div', { class: 'calc-keys' }, keys.map((k) => h('button', { type: 'button', class: k === '=' ? 'eq' : /[0-9.]/.test(k) ? 'num' : 'op', onclick: () => press(k) }, k))),
    h('p', { class: 'muted', style: { fontSize: '13px' } }, 'Tip: % means "percent of", so 20% × 3200 gives 640. You can also type with your keyboard.'));
}
export function evaluate(src) {
  const expr = String(src).replace(/[×x]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/,/g, '').replace(/\$/g, '')
    .replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
  if (!expr.trim() || !/^[0-9+\-*/(). ]+$/.test(expr)) return null;
  try {
    const v = Function('"use strict";return (' + expr + ')')();
    return Number.isFinite(v) ? v : null;
  } catch { return null; }
}

// ---------- floating buttons ----------
const icon = (d) => h('svg', { viewBox: '0 0 24 24', width: 20, height: 20, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, h('path', { d }));
const bar = h('div', { class: 'toolbtns' },
  h('button', { type: 'button', class: 'btn ghost small', 'aria-label': 'Open my dictionary', onclick: () => (open === 'dict' ? closeDrawer() : openDrawer('dict')) }, icon('M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7M8 11h5'), h('span', {}, 'Dictionary')),
  h('button', { type: 'button', class: 'btn ghost small', 'aria-label': 'Open calculator', onclick: () => (open === 'calc' ? closeDrawer() : openDrawer('calc')) }, icon('M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h8'), h('span', {}, 'Calculator')));
document.querySelector('.stats').prepend(bar);
