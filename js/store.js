// Progress storage. Think of it as a save file with two slots:
//  - this browser (localStorage), always on, works offline;
//  - your Google account via Firebase, when you sign in, so progress follows you between devices.
// On sign-in the two slots are merged, keeping the best result for each lesson.
import { firebaseConfig } from './config.js';

const FB = 'https://www.gstatic.com/firebasejs/13.5.0/';

const KEY = 'plutus.progress.v1';
const listeners = new Set();
let progress = load();
let fb = null;       // { auth, db, ...functions } once Firebase loads
let user = null;     // signed-in user, if any
let pushTimer = null;

function blank() { return { done: {}, last: null, updatedAt: 0 }; }
function load() {
  try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return blank(); }
}
function saveLocal() { localStorage.setItem(KEY, JSON.stringify(progress)); }
function emit() { listeners.forEach((fn) => fn(progress)); }

export const cloudEnabled = () => Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
export const getUser = () => user;
export const getProgress = () => progress;
export const onChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

export function totalXp(p = progress) {
  return Object.values(p.done).reduce((s, r) => s + (r.xp || 0), 0);
}
export const XP_PER_LEVEL = 150;
export function levelInfo(xp = totalXp()) {
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const into = xp % XP_PER_LEVEL;
  return { level, into, need: XP_PER_LEVEL, pct: Math.round((into / XP_PER_LEVEL) * 100) };
}

// Record a finished lesson. Keeps your best attempt.
export function complete(id, { xp, score = null, badge = null }) {
  const prev = progress.done[id];
  const better = !prev || xp > prev.xp;
  if (better) progress.done[id] = { xp, score, badge, at: Date.now() };
  progress.last = id;
  progress.updatedAt = Date.now();
  saveLocal(); emit(); schedulePush();
  return { gained: better ? xp - (prev?.xp || 0) : 0, first: !prev };
}
export function setLast(id) {
  progress.last = id; progress.updatedAt = Date.now(); saveLocal(); schedulePush();
}
export function resetAll() {
  progress = blank(); saveLocal(); emit(); schedulePush(true);
}

function merge(a, b) {
  const out = { ...blank(), done: { ...a.done } };
  for (const [id, r] of Object.entries(b.done || {})) {
    if (!out.done[id] || (r.xp || 0) > (out.done[id].xp || 0)) out.done[id] = r;
  }
  const newer = (a.updatedAt || 0) >= (b.updatedAt || 0) ? a : b;
  out.last = newer.last;
  out.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0);
  return out;
}

// ---------- Firebase (Google sign-in + Firestore) ----------
export async function initCloud() {
  if (!cloudEnabled()) return;
  const [{ initializeApp }, A, F] = await Promise.all([
    import(FB + 'firebase-app.js'), import(FB + 'firebase-auth.js'), import(FB + 'firebase-firestore.js'),
  ]);
  const app = initializeApp(firebaseConfig);
  fb = { auth: A.getAuth(app), db: F.getFirestore(app), A, F };
  A.onAuthStateChanged(fb.auth, (u) => setUser(u));
}

async function setUser(u) {
  user = u ? { id: u.uid, email: u.email, name: u.displayName } : null;
  if (user) await pull();
  emit();
}

const ref = () => fb.F.doc(fb.db, 'progress', user.id);

async function pull() {
  try {
    const snap = await fb.F.getDoc(ref());
    progress = merge(progress, snap.exists() ? snap.data() : blank());
    saveLocal();
    await push();
  } catch (e) { console.warn('[plutus] pull failed', e); }
}

function schedulePush(now = false) {
  if (!fb || !user) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(push, now ? 0 : 800);
}
async function push() {
  if (!fb || !user) return;
  try { await fb.F.setDoc(ref(), { ...progress, syncedAt: fb.F.serverTimestamp() }); }
  catch (e) { console.warn('[plutus] push failed', e); }
}

export async function signIn() {
  if (!fb) throw new Error('Cloud sync is not set up yet.');
  await fb.A.signInWithPopup(fb.auth, new fb.A.GoogleAuthProvider());
}
export async function signOut() {
  if (fb) await fb.A.signOut(fb.auth);
  user = null; emit();
}
