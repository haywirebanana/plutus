import { h, toast, confetti, lockIcon } from './ui.js';
import * as store from './store.js';
import { branches, findModule, findLesson } from './curriculum.js';
import { tankPreview } from './lessons/m11.js';

const app = document.getElementById('app');

// ---------- header ----------
function renderHeader() {
  const xp = store.totalXp();
  const { level, into, need, pct } = store.levelInfo(xp);
  document.getElementById('lvl').textContent = 'Level ' + level;
  document.getElementById('xptext').textContent = `${into} / ${need} XP`;
  document.getElementById('xpbar').style.width = pct + '%';
  const badges = Object.values(store.getProgress().done).filter((r) => r.badge).length;
  document.getElementById('badges').textContent = badges + (badges === 1 ? ' badge' : ' badges');
  const u = store.getUser();
  document.getElementById('accountBtn').textContent = u ? 'Synced ✓' : 'Sign in';
}

// ---------- helpers ----------
const isDone = (id) => Boolean(store.getProgress().done[id]);
function moduleProgress(m) {
  if (!m.lessons) return { done: 0, total: m.count || 0, pct: 0 };
  const done = m.lessons.filter((l) => isDone(l.id)).length;
  return { done, total: m.lessons.length, pct: Math.round((done / m.lessons.length) * 100) };
}
function nextLesson(m) {
  return m.lessons.find((l) => !isDone(l.id)) || null;
}

// ---------- hub ----------
function renderHub() {
  const f = branches[0];
  const m11 = f.modules[0];
  const branchDone = f.modules.reduce((s, m) => s + moduleProgress(m).done, 0);
  const branchTotal = f.modules.reduce((s, m) => s + moduleProgress(m).total, 0);

  const node = (b, small = false) => {
    if (b.id === 1) {
      return h('a', { class: 'node active', href: '#/m/1.1' },
        h('span', { class: 'num' }, b.id),
        h('span', { class: 'nlabel' }, h('strong', {}, b.name), h('small', {}, `In progress · ${Math.round(branchDone / branchTotal * 100)}%`)));
    }
    return h('div', { class: 'node locked' + (b.side ? ' side' : ''), title: 'Locked: finish the branch above first' },
      h('span', { class: 'num' }, b.id),
      h('span', { class: 'nlabel' }, h('span', {}, b.name), small ? null : h('small', {}, b.tag)),
      small ? null : lockIcon());
  };
  const B = (i) => branches[i];
  const tree = h('aside', { class: 'card tree', 'aria-label': 'Skill tree' },
    h('h2', {}, 'Skill tree'),
    node(B(0)), h('div', { class: 'link' }),
    h('div', { class: 'tree-row' }, node(B(1), true), node(B(2), true)), h('div', { class: 'link' }),
    node(B(3)), h('div', { class: 'link' }),
    node(B(4)), h('div', { class: 'link' }),
    h('div', { class: 'tree-row' }, node(B(5), true), node(B(6), true)),
    h('p', { class: 'tree-note' }, 'Branches unlock as you finish the ones above them. Dashed is an optional side lab. Credit and Accounting can be done in either order.'));

  const nl = nextLesson(m11);
  const cont = nl
    ? h('section', { class: 'card continue' },
        h('div', { class: 'preview' }, tankPreview()),
        h('div', { class: 'info' },
          h('span', { class: 'eyebrow' }, store.getProgress().last ? 'Continue where you left off' : 'Start your first quest'),
          h('h2', {}, `${nl.id} · ${nl.title}`),
          h('span', { class: 'muted' }, `${nl.format} · about ${nl.minutes} min · +${nl.xp} XP`)),
        h('a', { class: 'btn', href: '#/l/' + nl.id }, store.getProgress().last ? 'Resume' : 'Start'))
    : h('section', { class: 'card continue' },
        h('div', { class: 'preview' }, tankPreview()),
        h('div', { class: 'info' },
          h('span', { class: 'eyebrow' }, 'Module complete'),
          h('h2', {}, 'You finished 1.1 · Where money goes'),
          h('span', { class: 'muted' }, 'Module 1.2 Budgeting systems is being built next. Replay any quest to beat your score.')),
        h('a', { class: 'btn ghost', href: '#/m/1.1' }, 'Review'));

  const tiles = f.modules.map((m) => {
    const p = moduleProgress(m);
    const playable = Boolean(m.lessons);
    const status = !playable ? h('span', { class: 'status muted' }, 'Coming soon')
      : p.done === p.total ? h('span', { class: 'status', style: { color: 'var(--green)' } }, 'Done')
      : p.done ? h('span', { class: 'status', style: { color: 'var(--blue)' } }, `${p.done} of ${p.total}`)
      : h('span', { class: 'status', style: { color: 'var(--blue)' } }, 'Ready');
    const body = [
      h('div', { class: 'top' }, h('strong', {}, `${m.id} ${m.name}`), status),
      h('span', { class: 'muted', style: { fontSize: '14px' } }, m.blurb),
      h('div', { class: 'bar' }, h('div', { class: 'bar-fill' + (p.done === p.total && playable ? ' green' : ''), style: { width: p.pct + '%' } })),
      h('span', { class: 'muted', style: { fontSize: '12px' } },
        playable ? `${p.done} of ${p.total} quests · badge: ${m.badge}` : `${p.total} lessons · unlocks soon`),
    ];
    return playable ? h('a', { class: 'card tile', href: '#/m/' + m.id }, body) : h('div', { class: 'card tile soon' }, body);
  });

  const bossDone = isDone('1.1.7');
  app.replaceChildren(h('div', { class: 'wrap' }, h('div', { class: 'hub' }, tree,
    h('div', { class: 'stack', style: { gap: '22px' } },
      cont,
      h('section', { class: 'stack', style: { gap: '12px' } },
        h('h2', { style: { fontSize: '19px' } }, 'Branch 1 · Foundations'),
        h('p', { class: 'muted', style: { fontSize: '14px', marginTop: '-6px' } }, f.analogy + ' Nothing else works well if cash flow is buggy.'),
        h('div', { class: 'grid2' }, tiles)),
      h('section', { class: 'side-row' },
        h('a', { class: 'card', href: '#/l/1.1.7', style: { textDecoration: 'none', color: 'inherit' } },
          h('div', { class: 'icon-box', style: { borderColor: 'var(--gold)', color: 'var(--gold)' } }, '★'),
          h('div', { class: 'stack', style: { gap: '2px' } }, h('strong', { style: { fontSize: '14px' } }, 'Boss quiz: Cash Flow Rookie'),
            h('span', { class: 'muted', style: { fontSize: '12px' } }, bossDone ? 'Badge earned. Replay to beat your score.' : 'End of Module 1.1 · earns a badge'))),
        h('div', { class: 'card' },
          h('div', { class: 'icon-box', style: { fontFamily: 'monospace' } }, '</>'),
          h('div', { class: 'stack', style: { gap: '2px' } }, h('strong', { style: { fontSize: '14px' } }, 'Side quests (Python)'),
            h('span', { class: 'muted', style: { fontSize: '12px' } }, 'First one arrives with Module 1.4 · optional'))))))));
}

// ---------- module page ----------
function renderModule(id) {
  const m = findModule(id);
  if (!m || !m.lessons) return renderHub();
  const p = moduleProgress(m);
  const nl = nextLesson(m);
  const items = [];
  m.lessons.forEach((l, i) => {
    const done = isDone(l.id);
    const rec = store.getProgress().done[l.id];
    const cls = 'card quest' + (done ? ' done' : '') + (nl && nl.id === l.id ? ' next' : '') + (l.kind === 'boss' ? ' boss' : '');
    if (i) items.push(h('div', { class: 'path-link' }));
    items.push(h('a', { class: cls, href: '#/l/' + l.id },
      h('span', { class: 'dot' }, done ? '✓' : l.kind === 'boss' ? '★' : l.kind === 'game' ? '▶' : i + 1),
      h('span', { class: 'qinfo' }, h('strong', {}, l.title), h('span', { class: 'qmeta' }, `${l.format} · ${l.minutes} min · ${l.level}`)),
      h('span', { class: 'xp' }, done ? `${rec.xp} / ${l.xp} XP` : `+${l.xp} XP`)));
  });
  app.replaceChildren(h('div', { class: 'wrap', style: { maxWidth: '860px' } },
    h('a', { class: 'back', href: '#/' }, '← Back to hub'),
    h('div', { class: 'module-head' },
      h('span', { class: 'eyebrow' }, 'Branch 1 · Foundations · Module ' + m.id),
      h('h1', {}, m.name),
      h('p', { class: 'muted' }, 'Follow the money from your paycheque to your bank account, then see what you own, what you owe, and why prices creep up. Finish the boss quiz to earn the ' + m.badge + ' badge.'),
      h('div', { class: 'row', style: { gap: '12px', marginTop: '6px' } },
        h('div', { class: 'bar', style: { flex: '1', maxWidth: '320px' } }, h('div', { class: 'bar-fill', style: { width: p.pct + '%' } })),
        h('span', { class: 'muted', style: { fontSize: '14px' } }, `${p.done} of ${p.total} quests`))),
    h('div', { class: 'quest-path' }, items)));
}

// ---------- lesson player ----------
function renderLesson(id) {
  const found = findLesson(id);
  if (!found) return renderHub();
  const { lesson, module } = found;
  store.setLast(id);
  let i = 0;
  let score = 1;           // 0..1, set by games and quizzes
  let gated = false;
  const stepsBar = h('div', { class: 'steps', 'aria-hidden': 'true' }, lesson.steps.map(() => h('span')));
  const stage = h('section', { class: 'card stage' });
  const back = h('button', { class: 'btn ghost', type: 'button', onclick: () => go(i - 1) }, 'Back');
  const next = h('button', { class: 'btn', type: 'button', onclick: () => go(i + 1) }, 'Next');
  const hint = h('span', { class: 'muted', style: { fontSize: '14px' } });

  const api = {
    gate(msg = 'Finish this step to continue') { gated = true; next.disabled = true; hint.textContent = msg; },
    open() { gated = false; next.disabled = false; hint.textContent = ''; },
    setScore(s) { score = Math.max(0, Math.min(1, s)); },
    next: () => go(i + 1),
  };

  function go(n) {
    if (n >= lesson.steps.length) return finish();
    if (n < 0) return;
    i = n; gated = false;
    next.disabled = false; hint.textContent = '';
    stage.replaceChildren(...[].concat(lesson.steps[i](api)));
    stage.style.animation = 'none'; void stage.offsetWidth; stage.style.animation = '';
    [...stepsBar.children].forEach((s, j) => s.classList.toggle('on', j <= i));
    back.style.visibility = i === 0 ? 'hidden' : 'visible';
    next.textContent = i === lesson.steps.length - 1 ? 'Finish' : 'Next';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function finish() {
    const xp = Math.round(lesson.xp * score);
    const passed = lesson.kind !== 'boss' || score >= (lesson.pass || 0.75);
    const badge = lesson.kind === 'boss' && passed ? module.badge : null;
    const before = store.levelInfo().level;
    const { gained } = store.complete(lesson.id, { xp, score, badge });
    const after = store.levelInfo().level;
    const nl = nextLesson(module);
    const kids = [];
    if (badge) kids.push(h('div', { class: 'badge-medal' }, badge), h('h1', {}, 'Badge earned!'));
    else if (lesson.kind === 'boss' && !passed) kids.push(h('h1', {}, 'So close'), h('p', { class: 'lead' }, `You need ${Math.round((lesson.pass || .75) * lesson.questions)} right to earn the badge. Review the quests and try again.`));
    else kids.push(h('span', { class: 'eyebrow' }, 'Quest complete'), h('h1', {}, lesson.title));
    kids.push(h('div', { class: 'xp-burst' }, gained ? `+${gained} XP` : `${xp} XP`));
    if (!gained && store.getProgress().done[lesson.id]) kids.push(h('p', { class: 'muted' }, `Your best is ${store.getProgress().done[lesson.id].xp} / ${lesson.xp} XP. Beat it to earn more.`));
    if (after > before) kids.push(h('p', { class: 'lead' }, h('strong', {}, `Level up! You are now level ${after}.`)));
    if (lesson.takeaway) kids.push(h('p', { class: 'lead', style: { maxWidth: '52ch' } }, lesson.takeaway));
    kids.push(h('div', { class: 'row', style: { justifyContent: 'center', marginTop: '8px' } },
      h('a', { class: 'btn ghost', href: '#/m/' + module.id }, 'Module map'),
      nl ? h('a', { class: 'btn', href: '#/l/' + nl.id }, 'Next: ' + nl.title) : h('a', { class: 'btn', href: '#/' }, 'Back to hub')));
    stage.replaceChildren(...kids);
    stage.classList.add('result');
    nav.style.display = 'none';
    [...stepsBar.children].forEach((s) => s.classList.add('on'));
    if (gained || badge) confetti();
    if (after > before) toast(`Level ${after} reached`);
  }

  const nav = h('div', { class: 'lesson-nav' }, back, h('div', { class: 'row', style: { gap: '14px' } }, hint, next));
  app.replaceChildren(h('div', { class: 'wrap' }, h('div', { class: 'lesson' },
    h('div', { class: 'lesson-top' },
      h('a', { class: 'back', href: '#/m/' + module.id, style: { margin: 0 } }, '← ' + module.id + ' ' + module.name),
      stepsBar,
      h('span', { class: 'pill', style: { borderColor: 'var(--blue)', color: 'var(--blue)' } }, `+${lesson.xp} XP`)),
    stage, nav)));
  go(0);
}

// ---------- account dialog ----------
function openAccount() {
  const dlg = document.getElementById('accountDlg');
  const u = store.getUser();
  const close = h('button', { class: 'btn ghost', type: 'button', onclick: () => dlg.close() }, 'Close');
  let body;
  if (!store.cloudEnabled()) {
    body = [h('h2', {}, 'Saved on this device'),
      h('p', { class: 'muted' }, 'Your progress lives in this browser, like a save file on a console. Cloud sync turns on once the Supabase project is connected.'),
      h('div', { class: 'row' }, close)];
  } else if (u) {
    body = [h('h2', {}, 'Synced'),
      h('p', { class: 'muted' }, `Signed in as ${u.email}. Your progress follows you to any device you sign in on.`),
      h('div', { class: 'row' }, h('button', { class: 'btn ghost', type: 'button', onclick: async () => { await store.signOut(); dlg.close(); toast('Signed out'); } }, 'Sign out'), close)];
  } else {
    const input = h('input', { type: 'email', id: 'email', required: true, autocomplete: 'email', placeholder: 'you@example.com' });
    const msg = h('p', { class: 'muted', style: { fontSize: '14px' } });
    body = [h('form', { onsubmit: async (e) => {
      e.preventDefault(); msg.textContent = 'Sending…';
      try { await store.signIn(input.value.trim()); msg.textContent = 'Check your inbox for a sign-in link. Open it in this browser.'; }
      catch (err) { msg.textContent = 'Could not send the link: ' + err.message; }
    } },
      h('h2', {}, 'Sync your progress'),
      h('p', { class: 'muted' }, 'Sign in with a one-time email link, no password. Anything you have already earned on this device comes with you.'),
      h('label', { class: 'field', for: 'email' }, 'Email', input),
      h('div', { class: 'row' }, h('button', { class: 'btn', type: 'submit' }, 'Email me a link'), close), msg)];
  }
  dlg.replaceChildren(...body);
  dlg.showModal();
}
document.getElementById('accountBtn').addEventListener('click', openAccount);

// ---------- router ----------
function route() {
  const hash = location.hash.replace(/^#\/?/, '');
  const [kind, id] = hash.split('/');
  if (kind === 'm') renderModule(id);
  else if (kind === 'l') renderLesson(id);
  else renderHub();
  renderHeader();
  app.focus({ preventScroll: true });
}
window.addEventListener('hashchange', route);
store.onChange(() => { renderHeader(); if (!location.hash.startsWith('#/l/')) route(); });
route();
store.initCloud().catch((e) => console.warn('[plutus] cloud init failed', e));
