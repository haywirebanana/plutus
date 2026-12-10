// Tiny DOM helpers so the rest of the code reads like markup.
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElementNS(
    SVG_TAGS.has(tag) ? 'http://www.w3.org/2000/svg' : 'http://www.w3.org/1999/xhtml', tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'class') el.setAttribute('class', v);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}
const SVG_TAGS = new Set(['svg', 'g', 'path', 'rect', 'circle', 'line', 'text', 'defs', 'clipPath', 'linearGradient', 'stop', 'polygon', 'ellipse', 'tspan']);

export const money = (n, cents = false) => (n < 0 ? '−$' : '$') + Math.abs(n).toLocaleString('en-CA', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });

export function analogy(title, text) {
  return h('div', { class: 'analogy' }, h('span', { class: 'aicon', 'aria-hidden': 'true' }, '≈'),
    h('div', {}, h('strong', {}, title + ' '), text));
}

export function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), 2600);
}

export function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = h('div', { class: 'confetti', 'aria-hidden': 'true' });
  const colors = ['#2563eb', '#15803d', '#c2410c', '#d4a017', '#7c3aed'];
  for (let i = 0; i < 80; i++) {
    box.append(h('i', { style: {
      left: Math.random() * 100 + 'vw', background: colors[i % colors.length],
      animationDuration: 1.6 + Math.random() * 1.8 + 's', animationDelay: Math.random() * .4 + 's',
    } }));
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 4000);
}

// A multiple-choice question. onDone(correct) fires once the learner answers.
export function question({ q, options, answer, explain }, onDone) {
  const fb = h('div');
  const btns = options.map((o, i) => h('button', { class: 'opt', type: 'button', onclick: () => pick(i) }, o));
  function pick(i) {
    btns.forEach((b, j) => {
      b.disabled = true;
      if (j === answer) b.classList.add('right');
      else if (j === i) b.classList.add('wrong');
    });
    const ok = i === answer;
    fb.replaceChildren(h('div', { class: 'feedback ' + (ok ? 'good' : 'bad') },
      h('strong', {}, ok ? 'Nice. ' : 'Not quite. '), explain));
    onDone && onDone(ok);
  }
  return h('div', { class: 'stack' }, h('h2', {}, q), h('div', { class: 'options' }, btns), fb);
}

export const lockIcon = () => h('svg', { class: 'lock', viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6', 'aria-hidden': 'true' },
  h('rect', { x: '3', y: '7', width: '10', height: '7', rx: '1.5' }), h('path', { d: 'M5.5 7V5a2.5 2.5 0 0 1 5 0v2' }));
