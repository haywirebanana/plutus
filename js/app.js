import { h, toast, confetti, lockIcon } from './ui.js';
import * as store from './store.js';
import { branches, findModule, findLesson, findBranch, branchOf, allModules } from './curriculum.js';
import { setHere } from './tools.js';
import { BADGES, findBadge, medal } from './badges.js';

const app = document.getElementById('app');
const xpPill = (t, earned = false) => h('span', { class: 'xp-pill' + (earned ? ' earned' : '') }, t);
const timePill = (min) => h('span', { class: 'time-pill' }, '⏱ ' + min + ' min');

// ---------- header ----------
function renderHeader() {
  const xp = store.totalXp();
  const { level, into, need, pct } = store.levelInfo(xp);
  document.getElementById('lvl').textContent = 'Level ' + level;
  document.getElementById('xptext').textContent = `${into} / ${need} XP`;
  document.getElementById('xpbar').style.width = pct + '%';
  const badges = Object.keys(store.getAch()).length;
  document.getElementById('badges').textContent = `🏅 ${badges} / ${BADGES.length} badges`;
  const u = store.getUser();
  document.getElementById('accountBtn').textContent = u ? 'Synced ✓' : 'Sign in';
}

// ---------- helpers ----------
const isDone = (id) => Boolean(store.getProgress().done[id]);
function moduleProgress(m) {
  if (!m.lessons) return { done: 0, total: m.count || 0, pct: 0, xp: 0, maxXp: 0 };
  const done = m.lessons.filter((l) => isDone(l.id)).length;
  const xp = m.lessons.reduce((s, l) => s + (store.getProgress().done[l.id]?.xp || 0), 0);
  const maxXp = m.lessons.reduce((s, l) => s + l.xp, 0);
  return { done, total: m.lessons.length, pct: Math.round((done / m.lessons.length) * 100), xp, maxXp };
}
const nextLesson = (m) => m.lessons.find((l) => !isDone(l.id)) || null;

// Where you are right now: the quest you last opened (if unfinished) or the next one to do.
function current(m) {
  const p = store.getProgress();
  const found = p.last && findLesson(p.last);
  if (found && found.module === m && !isDone(p.last)) return { lesson: found.lesson, step: p.lastStep || 0, midway: (p.lastStep || 0) > 0 };
  const nl = nextLesson(m);
  return nl ? { lesson: nl, step: 0, midway: false } : null;
}
const questNo = (m, l) => m.lessons.indexOf(l) + 1;

// The module you're working on: the one with your last opened (unfinished) quest, else the first unfinished one.
function currentModule() {
  const p = store.getProgress();
  const found = p.last && findLesson(p.last);
  if (found && !isDone(p.last)) return found.module;
  // Prefer the next unfinished module in the branch you were last in, then anywhere.
  const lastB = found && branchOf(found.module);
  return (lastB && lastB.modules.find((m) => nextLesson(m))) || allModules.find((m) => m.lessons && nextLesson(m)) || null;
}

// ---------- hub ----------
const SIDE_QUESTS = 'https://github.com/haywirebanana/plutus/tree/main/side-quests';
function branchStats(b) {
  const ms = (b.modules || []).filter((m) => m.lessons);
  const done = ms.reduce((s, m) => s + moduleProgress(m).done, 0);
  const total = ms.reduce((s, m) => s + moduleProgress(m).total, 0);
  return { done, total, pct: total ? Math.round(done / total * 100) : 0 };
}
function renderHub(bid) {
  const cm = currentModule();
  const sel = (bid && findBranch(bid)) || (cm && branchOf(cm)) || branches[0];
  const cur = cm && current(cm);

  const node = (b, small = false) => {
    const st = branchStats(b);
    const ready = (b.modules || []).length > 0;
    const isSel = b === sel, isHere = cm && branchOf(cm) === b;
    const cls = 'node ' + (isSel ? 'active' : ready ? 'open' : 'locked') + (b.side ? ' side' : '') + (ready && st.done === st.total ? ' done' : '');
    const sub = !ready ? 'Being built' : st.done === st.total ? 'Cleared ✓' : st.done ? `${st.pct}% done` : b.tag;
    const kids = [h('span', { class: 'num' }, b.id),
      h('span', { class: 'nlabel' }, small ? h('span', {}, b.name) : h('strong', {}, b.name), h('small', {}, sub)),
      isHere ? h('span', { class: 'you' }, 'You') : null];
    return ready ? h('a', { class: cls, href: '#/b/' + b.id }, kids) : h('div', { class: cls, title: 'Coming soon' }, kids, small ? null : lockIcon());
  };
  const Br = (i) => branches[i];
  const tree = h('aside', { class: 'card tree', 'aria-label': 'Skill tree' },
    h('h2', {}, 'Skill tree'),
    node(Br(0)), h('div', { class: 'link' }),
    h('div', { class: 'tree-row' }, node(Br(1), true), node(Br(2), true)), h('div', { class: 'link' }),
    node(Br(3)), h('div', { class: 'link' }),
    node(Br(4)), h('div', { class: 'link' }),
    h('div', { class: 'tree-row' }, node(Br(5), true), node(Br(6), true)),
    h('p', { class: 'tree-note' }, 'Every branch is open. Recommended: top to bottom. Credit and Accounting go in either order. Dashed = optional lab, best after Investing.'));

  let cont;
  if (cur) {
    const l = cur.lesson, n = l.steps.length;
    cont = h('section', { class: 'card continue' },
      h('div', { class: 'preview' }, cm.preview()),
      h('div', { class: 'info' },
        h('span', { class: 'eyebrow' }, cur.midway ? 'You’re in the middle of' : store.getProgress().last ? 'Up next' : 'Start your first quest'),
        h('h2', {}, `${l.id} · ${l.title}`),
        h('div', { class: 'pills', style: { marginTop: '4px' } },
          h('span', { class: 'step-pill' }, `${cm.id} · Quest ${questNo(cm, l)} of ${cm.lessons.length}` + (cur.midway ? ` · step ${cur.step + 1} of ${n}` : '')),
          xpPill('+' + l.xp + ' XP'), timePill(l.minutes),
          h('span', { class: 'muted', style: { fontSize: '13px' } }, l.format))),
      h('a', { class: 'btn', href: `#/l/${l.id}/${cur.step}` }, cur.midway ? 'Resume' : store.getProgress().last ? 'Continue' : 'Start'));
  } else {
    cont = h('section', { class: 'card continue' },
      h('div', { class: 'preview' }, branches[0].modules[3].preview()),
      h('div', { class: 'info' },
        h('span', { class: 'eyebrow' }, 'Everything cleared'),
        h('h2', {}, 'You beat the whole tree! 🎉'),
        h('span', { class: 'muted' }, 'Replay any quest to beat your score, or chase the badges you missed.')),
      h('a', { class: 'btn ghost', href: '#/badges' }, 'Trophy case'));
  }

  const mods = sel.modules || [];
  const tiles = mods.map((m) => {
    const p = moduleProgress(m);
    const status = p.done === p.total ? h('span', { class: 'status', style: { color: 'var(--green)' } }, 'Cleared ✓')
      : h('span', { class: 'status', style: { color: 'var(--blue)' } }, `${p.done} of ${p.total}`);
    const c = m === cm && current(m);
    return h('a', { class: 'card tile', href: '#/m/' + m.id },
      h('div', { class: 'top' }, h('strong', {}, `${m.id} ${m.name}`), status),
      h('span', { class: 'muted', style: { fontSize: '14px' } }, m.blurb),
      h('div', { class: 'bar' }, h('div', { class: 'bar-fill' + (p.done === p.total ? ' green' : ''), style: { width: p.pct + '%' } })),
      h('div', { class: 'pills' }, xpPill(`${p.xp} / ${p.maxXp} XP`, p.xp > 0), c ? h('span', { class: 'here' }, `▶ Now: ${c.lesson.id}`) : null));
  });

  const bm = (cm && branchOf(cm) === sel ? cm : mods.find((m) => nextLesson(m))) || mods[mods.length - 1];
  const boss = bm && bm.lessons[bm.lessons.length - 1];
  const bossDone = bm && store.getAch()[bm.badgeId];
  const earned = Object.keys(store.getAch()).length;
  app.replaceChildren(h('div', { class: 'wrap' }, h('div', { class: 'hub' }, tree,
    h('div', { class: 'stack', style: { gap: '22px' } },
      cont,
      h('section', { class: 'stack', style: { gap: '12px' } },
        h('div', { class: 'branch-head' }, h('h2', { style: { fontSize: '19px' } }, `Branch ${sel.id} · ${sel.name}`), h('span', { class: 'pill' }, sel.tag)),
        h('p', { class: 'muted', style: { fontSize: '14px', marginTop: '-6px' } }, sel.blurb),
        mods.length ? h('div', { class: 'grid2' }, tiles) : h('div', { class: 'card tile soon' }, h('strong', {}, 'Coming soon'), h('span', { class: 'muted' }, 'This branch is being built.'))),
      h('section', { class: 'side-row' },
        boss ? h('a', { class: 'card', href: `#/l/${boss.id}/0`, style: { textDecoration: 'none', color: 'inherit' } },
          h('div', { class: 'icon-box', style: { borderColor: 'var(--gold)', color: 'var(--gold)' } }, '★'),
          h('div', { class: 'stack', style: { gap: '2px' } }, h('strong', { style: { fontSize: '14px' } }, 'Boss quiz: ' + bm.badge),
            h('span', { class: 'muted', style: { fontSize: '12px' } }, bossDone ? 'Beaten. Replay to beat your score.' : `End of Module ${bm.id} · earns a badge`))) : null,
        h('a', { class: 'card', href: '#/badges', style: { textDecoration: 'none', color: 'inherit' } },
          h('div', { style: { width: '44px', flexShrink: 0 } }, medal(findBadge(bm ? bm.badgeId : 'first-quest') || BADGES[0], { size: 44, locked: !bossDone })),
          h('div', { class: 'stack', style: { gap: '2px' } }, h('strong', { style: { fontSize: '14px' } }, 'Trophy case'),
            h('span', { class: 'muted', style: { fontSize: '12px' } }, `${earned} of ${BADGES.length} badges collected`))),
        h('a', { class: 'card', href: SIDE_QUESTS, target: '_blank', rel: 'noopener', style: { textDecoration: 'none', color: 'inherit' } },
          h('div', { class: 'icon-box', style: { fontFamily: 'monospace' } }, '</>'),
          h('div', { class: 'stack', style: { gap: '2px' } }, h('strong', { style: { fontSize: '14px' } }, 'Side quests (Python)'),
            h('span', { class: 'muted', style: { fontSize: '12px' } }, 'Optional scripts on GitHub'))))))));
}

// ---------- trophy case ----------
function renderBadges() {
  const ach = store.getAch();
  const n = Object.keys(ach).length;
  const groups = [{ id: 0, name: 'General' }, ...branches.map((b) => ({ id: b.id, name: `Branch ${b.id} · ${b.name}` }))];
  app.replaceChildren(h('div', { class: 'wrap', style: { maxWidth: '980px' } },
    h('a', { class: 'back', href: '#/' }, '← Back to hub'),
    h('div', { class: 'module-head' },
      h('span', { class: 'eyebrow' }, 'Trophy case'),
      h('h1', {}, `${n} of ${BADGES.length} badges`),
      h('p', { class: 'muted' }, 'Every badge is earned once and kept forever. Locked ones tell you how to get them.')),
    groups.map((g) => {
      const list = BADGES.filter((b) => b.group === g.id);
      if (!list.length) return null;
      const got = list.filter((b) => ach[b.id]).length;
      return h('section', { class: 'trophy-group' }, h('h2', {}, `${g.name} `, h('span', { class: 'muted', style: { fontSize: '14px', fontWeight: 400 } }, `${got} / ${list.length}`)),
        h('div', { class: 'trophies' }, list.map((b) => {
          const at = ach[b.id];
          return h('div', { class: 'card trophy' + (at ? '' : ' locked') },
            medal(b, { size: 110, locked: !at }),
            h('strong', {}, b.name),
            h('small', {}, b.how),
            at ? h('span', { class: 'date' }, 'Earned ' + new Date(at).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' })) : null);
        })));
    })));
}

// ---------- module page ----------
function renderModule(id) {
  const m = findModule(id);
  if (!m || !m.lessons) return renderHub();
  const p = moduleProgress(m);
  const cur = current(m);
  const items = [];
  m.lessons.forEach((l, i) => {
    const done = isDone(l.id);
    const rec = store.getProgress().done[l.id];
    const here = cur && cur.lesson === l;
    const cls = 'card quest' + (done ? ' done' : '') + (here ? ' next' : '') + (l.kind === 'boss' ? ' boss' : '');
    if (i) items.push(h('div', { class: 'path-link' }));
    items.push(h('a', { class: cls, href: `#/l/${l.id}/${here ? cur.step : 0}` },
      h('span', { class: 'dot' }, done ? '✓' : l.kind === 'boss' ? '★' : l.kind === 'game' ? '▶' : i + 1),
      h('span', { class: 'qinfo' }, h('strong', {}, l.title, here ? h('span', { class: 'here-tag' }, cur.midway ? `You’re here · step ${cur.step + 1}` : 'Up next') : null),
        h('span', { class: 'pills', style: { marginTop: '4px' } }, timePill(l.minutes), h('span', { class: 'qmeta' }, `${l.format} · ${l.level}`))),
      done ? xpPill(`${rec.xp} / ${l.xp} XP`, true) : xpPill(`+${l.xp} XP`)));
  });
  app.replaceChildren(h('div', { class: 'wrap', style: { maxWidth: '860px' } },
    h('a', { class: 'back', href: '#/' }, '← Back to hub'),
    h('div', { class: 'module-head' },
      h('span', { class: 'eyebrow' }, `Branch ${branchOf(m).id} · ${branchOf(m).name} · Module ${m.id}`),
      h('h1', {}, m.name),
      h('p', { class: 'muted' }, m.about + ' Beat the boss quiz for the ' + m.badge + ' badge.'),
      h('div', { class: 'row', style: { gap: '12px', marginTop: '6px' } },
        h('div', { class: 'bar', style: { flex: '1', maxWidth: '320px' } }, h('div', { class: 'bar-fill', style: { width: p.pct + '%' } })),
        h('span', { class: 'muted', style: { fontSize: '14px' } }, `${p.done} of ${p.total} quests`),
        xpPill(`${p.xp} / ${p.maxXp} XP`, p.xp > 0))),
    h('div', { class: 'quest-path' }, items)));
}

// ---------- lesson player ----------
function renderLesson(id, startStep = 0) {
  const found = findLesson(id);
  if (!found) return renderHub();
  const { lesson, module } = found;
  const achBefore = new Set(Object.keys(store.getAch()));
  let i = 0;
  let score = 1;           // 0..1, set by games and quizzes
  const stepsBar = h('div', { class: 'steps', 'aria-hidden': 'true' }, lesson.steps.map(() => h('span')));
  const stepLabel = h('span', { class: 'step-pill' });
  const stage = h('section', { class: 'card stage' });
  const back = h('button', { class: 'btn ghost', type: 'button', onclick: () => go(i - 1) }, 'Back');
  const next = h('button', { class: 'btn', type: 'button', onclick: () => go(i + 1) }, 'Next');
  const hint = h('span', { class: 'muted', style: { fontSize: '14px' } });

  const api = {
    ctx: { id: lesson.id, step: 0, title: lesson.title },
    gate(msg = 'Finish this step to continue') { next.disabled = true; hint.textContent = msg; },
    open() { next.disabled = false; hint.textContent = ''; },
    setScore(s) { score = Math.max(0, Math.min(1, s)); },
    next: () => go(i + 1),
  };

  function go(n) {
    if (n >= lesson.steps.length) return finish();
    if (n < 0) return;
    i = n;
    api.ctx = { id: lesson.id, step: i, title: lesson.title };
    setHere(api.ctx);
    store.setLast(lesson.id, i);
    history.replaceState(null, '', `#/l/${lesson.id}/${i}`);
    next.disabled = false; hint.textContent = '';
    stage.classList.remove('result'); nav.style.display = '';
    stage.replaceChildren(...[].concat(lesson.steps[i](api)));
    stage.style.animation = 'none'; void stage.offsetWidth; stage.style.animation = '';
    [...stepsBar.children].forEach((s, j) => s.classList.toggle('on', j <= i));
    stepLabel.textContent = `Quest ${questNo(module, lesson)} of ${module.lessons.length} · step ${i + 1} of ${lesson.steps.length}`;
    back.style.visibility = i === 0 ? 'hidden' : 'visible';
    next.textContent = i === lesson.steps.length - 1 ? 'Finish' : 'Next';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function finish() {
    const xp = Math.round(lesson.xp * score);
    const passed = lesson.kind !== 'boss' || score >= (lesson.pass || 0.75);
    const before = store.levelInfo().level;
    const { gained } = store.complete(lesson.id, { xp, score, badge: lesson.kind === 'boss' && passed ? module.badge : null });
    store.earn('first-quest');
    if (lesson.kind === 'boss' && passed) store.earn(module.badgeId);
    if (lesson.kind === 'boss' && score === 1 && (lesson.perfect || module.id === '1.1')) store.earn(lesson.perfect ? lesson.perfect[0] : 'flawless');
    const br = branchOf(module);
    if (br.badge && br.modules.every((m) => store.getAch()[m.badgeId])) store.earn(br.badge.id);
    if (branches.every((b) => b.badge && store.getAch()[b.badge.id])) store.earn('plutus-legend');
    const fresh = Object.keys(store.getAch()).filter((k) => !achBefore.has(k)).map(findBadge).filter(Boolean);
    const after = store.levelInfo().level;
    const nl = nextLesson(module);
    setHere(null);
    history.replaceState(null, '', `#/l/${lesson.id}/done`);
    const kids = [];
    if (lesson.kind === 'boss' && !passed) kids.push(h('h1', {}, 'So close!'), h('p', { class: 'lead' }, `You need ${Math.round((lesson.pass || .75) * lesson.questions)} right for the badge. Peek at your dictionary and run it back.`));
    else kids.push(h('span', { class: 'eyebrow' }, lesson.kind === 'boss' ? 'Boss defeated' : 'Quest complete'), h('h1', {}, lesson.title));
    kids.push(h('div', { class: 'xp-burst' }, gained ? `+${gained} XP` : `${xp} XP`));
    if (!gained && store.getProgress().done[lesson.id]) kids.push(h('p', { class: 'muted' }, `Your best is ${store.getProgress().done[lesson.id].xp} / ${lesson.xp} XP. Beat it to earn more.`));
    if (after > before) kids.push(h('p', { class: 'lead' }, h('strong', {}, `Level up! You’re level ${after} now.`)));
    fresh.forEach((b) => kids.push(h('div', { class: 'unlock' }, medal(b, { size: 70 }), h('div', {}, h('span', { class: 'eyebrow' }, 'Badge unlocked'), h('div', {}, h('strong', {}, b.name)), h('small', { class: 'muted' }, b.how)))));
    if (lesson.takeaway) kids.push(h('p', { class: 'lead', style: { maxWidth: '52ch' } }, lesson.takeaway));
    kids.push(h('div', { class: 'row', style: { justifyContent: 'center', marginTop: '8px' } },
      h('a', { class: 'btn ghost', href: '#/m/' + module.id }, 'Module map'),
      fresh.length ? h('a', { class: 'btn ghost', href: '#/badges' }, 'Trophy case') : null,
      nl ? h('a', { class: 'btn', href: '#/l/' + nl.id + '/0' }, 'Next: ' + nl.title) : h('a', { class: 'btn', href: '#/' }, 'Back to hub')));
    stage.replaceChildren(...kids);
    stage.classList.add('result');
    nav.style.display = 'none';
    [...stepsBar.children].forEach((s) => s.classList.add('on'));
    stepLabel.textContent = `Quest ${questNo(module, lesson)} of ${module.lessons.length} · complete`;
    if (gained || fresh.length) confetti();
    if (after > before) toast(`Level ${after} reached`);
    renderHeader();
  }

  const nav = h('div', { class: 'lesson-nav' }, back, h('div', { class: 'row', style: { gap: '14px' } }, hint, next));
  app.replaceChildren(h('div', { class: 'wrap' }, h('div', { class: 'lesson' },
    h('div', { class: 'lesson-top' },
      h('a', { class: 'back', href: '#/m/' + module.id, style: { margin: 0 } }, '← ' + module.id + ' ' + module.name),
      stepsBar,
      h('div', { class: 'pills' }, stepLabel, xpPill(`+${lesson.xp} XP`))),
    stage, nav)));
  go(Math.min(Math.max(0, startStep | 0), lesson.steps.length - 1));
}

// ---------- account dialog ----------
function openAccount() {
  const dlg = document.getElementById('accountDlg');
  const u = store.getUser();
  const close = h('button', { class: 'btn ghost', type: 'button', onclick: () => dlg.close() }, 'Close');
  let body;
  if (!store.cloudEnabled()) {
    body = [h('h2', {}, 'Saved on this device'),
      h('p', { class: 'muted' }, 'Your progress lives in this browser, like a save file on a console. Google sign-in turns on once the Firebase project is connected.'),
      h('div', { class: 'row' }, close)];
  } else if (u) {
    body = [h('h2', {}, 'Synced'),
      h('p', { class: 'muted' }, `Signed in as ${u.name || u.email}. Your progress follows you to any device you sign in on.`),
      h('div', { class: 'row' }, h('button', { class: 'btn ghost', type: 'button', onclick: async () => { await store.signOut(); dlg.close(); toast('Signed out'); } }, 'Sign out'), close)];
  } else {
    const msg = h('p', { class: 'muted', style: { fontSize: '14px' } });
    body = [h('h2', {}, 'Sync your progress'),
      h('p', { class: 'muted' }, 'Sign in with Google to save your XP and badges to your account. Anything you have already earned on this device comes with you.'),
      h('div', { class: 'row' },
        h('button', { class: 'btn', type: 'button', onclick: async () => {
          msg.textContent = 'Opening Google sign-in…';
          try { await store.signIn(); dlg.close(); toast('Signed in. Progress synced.'); }
          catch (err) { msg.textContent = 'Sign-in did not finish: ' + (err.code || err.message); }
        } }, 'Continue with Google'), close), msg];
  }
  dlg.replaceChildren(...body);
  dlg.showModal();
}
document.getElementById('accountBtn').addEventListener('click', openAccount);

// ---------- router ----------
function route() {
  const hash = location.hash.replace(/^#\/?/, '');
  const [kind, id, step] = hash.split('/');
  if (kind !== 'l') setHere(null);
  if (kind === 'm') renderModule(id);
  else if (kind === 'l') renderLesson(id, +step || 0);
  else if (kind === 'badges') renderBadges();
  else if (kind === 'b') renderHub(+id);
  else renderHub();
  renderHeader();
  app.focus({ preventScroll: true });
}
window.addEventListener('hashchange', route);
store.onChange(() => { renderHeader(); if (!location.hash.startsWith('#/l/')) route(); });
route();
store.initCloud().catch((e) => console.warn('[plutus] cloud init failed', e));
