// Progress storage. Think of it as a save file with two slots:
//  - this browser (localStorage), always on, works offline;
//  - your Supabase account, when you sign in, so progress follows you between devices.
// On sign-in the two slots are merged, keeping the best result for each lesson.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const KEY = 'plutus.progress.v1';
const listeners = new Set();
let progress = load();
let sb = null;       // Supabase client, if configured
let user = null;     // signed-in user, if any
let pushTimer = null;

function blank() { return { done: {}, last: null, updatedAt: 0 }; }
function load() {
  try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return blank(); }
}
function saveLocal() { localStorage.setItem(KEY, JSON.stringify(progress)); }
function emit() { listeners.forEach((fn) => fn(progress)); }

export const cloudEnabled = () => Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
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

// ---------- Supabase ----------
export async function initCloud() {
  if (!cloudEnabled()) return;
  const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
  sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true } });
  const { data } = await sb.auth.getSession();
  await setUser(data.session?.user || null);
  sb.auth.onAuthStateChange((_e, session) => {
    const next = session?.user || null;
    if ((next && next.id) !== (user && user.id)) setUser(next);
  });
  // Clean "?code=..." out of the address bar after a magic-link login.
  if (location.search.includes('code=')) history.replaceState(null, '', location.pathname + location.hash);
}

async function setUser(u) {
  user = u;
  if (user) await pull();
  emit();
}

async function pull() {
  const { data, error } = await sb.from('progress').select('data').eq('user_id', user.id).maybeSingle();
  if (error) { console.warn('[plutus] pull failed', error); return; }
  progress = merge(progress, data?.data || blank());
  saveLocal();
  await push();
}

function schedulePush(now = false) {
  if (!sb || !user) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(push, now ? 0 : 800);
}
async function push() {
  if (!sb || !user) return;
  const { error } = await sb.from('progress').upsert({ user_id: user.id, data: progress, updated_at: new Date().toISOString() });
  if (error) console.warn('[plutus] push failed', error);
}

export async function signIn(email) {
  if (!sb) throw new Error('Cloud sync is not set up yet.');
  const redirect = location.origin + location.pathname;
  const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: redirect } });
  if (error) throw error;
}
export async function signOut() {
  if (sb) await sb.auth.signOut();
  user = null; emit();
}
