// Sign in with Google and sync progress across devices, through Firebase.
// Firebase Authentication signs people in; each person's progress is one
// Firestore document, users/{uid}, that only they can read and write.
// Everything still works signed out and offline: progress always lives in this
// browser first, and sync catches up whenever the device is online.
// Settings (theme, text size, voice…) stay per device and are not synced.
import { FIREBASE_CONFIG } from "./config.js";
import * as S from "./store.js";

const PROFILE_KEY = "eiu-account-v1";   // { uid, name, email, picture } of the signed-in user
const SYNC_KEY = "eiu-sync-v1";         // { uid, syncedAt, dirty }
const REDIRECT_KEY = "eiu-auth-redirect";
const SDK = "../vendor/firebase/firebase.mjs";

export const isConfigured = () => {
  const k = FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey;
  return typeof k === "string" && k.length > 10 && !k.startsWith("PASTE_") && !!FIREBASE_CONFIG.projectId;
};

// ---- small stores ----
function read(key) { try { return JSON.parse(localStorage.getItem(key)) || null; } catch (e) { return null; } }
function write(key, v) { if (v) localStorage.setItem(key, JSON.stringify(v)); else localStorage.removeItem(key); }

export function user() { const u = read(PROFILE_KEY); return u && u.uid ? u : null; }
const meta = () => read(SYNC_KEY) || {};

// ---- events ----
const subs = { user: new Set(), status: new Set(), remote: new Set() };
const on = (kind, fn) => { subs[kind].add(fn); return () => subs[kind].delete(fn); };
const emit = (kind, v) => subs[kind].forEach(fn => { try { fn(v); } catch (e) { /* ignore */ } });
export const onChange = fn => on("user", fn);       // signed in or out
export const onStatus = fn => on("status", fn);     // sync status changed
export const onRemote = fn => on("remote", fn);     // progress changed by sync

// idle | syncing | synced | offline | error
let status = { state: "idle", at: 0 };
export const syncStatus = () => status;
function setStatus(state) { status = { state, at: Date.now() }; emit("status", status); }

// ---- Firebase, loaded only when needed ----
let fbp = null, fb = null, auth = null, db = null;
function firebase() {
  if (!fbp) fbp = import(SDK).then(m => {
    fb = m;
    const app = m.initializeApp(FIREBASE_CONFIG);
    auth = m.initializeAuth(app, {
      persistence: [m.indexedDBLocalPersistence, m.browserLocalPersistence],
      popupRedirectResolver: m.browserPopupRedirectResolver
    });
    db = m.getFirestore(app);
    m.onAuthStateChanged(auth, onAuth);
    if (sessionStorage.getItem(REDIRECT_KEY)) {
      sessionStorage.removeItem(REDIRECT_KEY);
      m.getRedirectResult(auth).catch(e => console.warn("Sign-in:", e.code || e));
    }
    return m;
  }).catch(e => { fbp = null; throw e; });
  return fbp;
}

function onAuth(u) {
  const had = user();
  if (u) {
    const p = { uid: u.uid, name: u.displayName || u.email || "", email: u.email || "", picture: u.photoURL || "" };
    write(PROFILE_KEY, p);
    if (!had || had.uid !== p.uid || had.name !== p.name || had.picture !== p.picture) emit("user", p);
    sync();
  } else if (had) {
    // Signed out, or the sign-in ended on Google's side.
    write(PROFILE_KEY, null);
    write(SYNC_KEY, null);
    setStatus("idle");
    emit("user", null);
  }
}

// ---- signing in and out ----
export async function signIn() {
  const m = await firebase();
  const provider = new m.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  try {
    await m.signInWithPopup(auth, provider);
  } catch (e) {
    const code = e && e.code;
    if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return;
    if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
      sessionStorage.setItem(REDIRECT_KEY, "1");
      await m.signInWithRedirect(auth, provider);
      return;
    }
    throw e;
  }
}

// Progress stays on this device after signing out.
export async function signOut() {
  if (auth && auth.currentUser && meta().dirty) { try { await Promise.race([sync(), wait(4000)]); } catch (e) { /* ignore */ } }
  try { if (auth) await fb.signOut(auth); } catch (e) { /* ignore */ }
  if (user()) onAuth(null);
}
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---- sync ----
let rev = 0;          // bumps on every local change, so a change made during an upload isn't lost
let busy = null, again = false, timer = null;

const online = () => navigator.onLine !== false;

// Pull the account's progress, combine it with this device's, and send back what's newer.
export function sync() {
  if (!auth || !auth.currentUser) return Promise.resolve();
  if (!online()) { setStatus("offline"); return Promise.resolve(); }
  if (busy) { again = true; return busy; }
  busy = run().finally(() => { busy = null; if (again) { again = false; sync(); } });
  return busy;
}

async function run() {
  const uid = auth.currentUser.uid;
  const ref = fb.doc(db, "users", uid);
  setStatus("syncing");
  try {
    const snap = await fb.getDoc(ref);
    const m = meta();
    const fresh = m.uid !== uid;                       // first sync of this account on this device
    const dirty = fresh ? hasProgress(S.progress()) : !!m.dirty;
    let send = dirty;
    if (snap.exists()) {
      const r = snap.data();
      const at = +r.updatedAt || 0;
      if (fresh || at > (+m.syncedAt || 0)) {
        let remote = null;
        try { remote = JSON.parse(r.progress); } catch (e) { /* unreadable: keep ours */ }
        if (remote && typeof remote === "object") {
          S.setProgress(dirty ? merge(S.progress(), remote) : remote);
          emit("remote");
        }
        if (!dirty) write(SYNC_KEY, { uid, syncedAt: at, dirty: false });
      }
    } else {
      send = true;
    }
    if (send) {
      const mine = rev;
      const at = Math.max(Date.now(), (+meta().syncedAt || 0) + 1);
      await fb.setDoc(ref, { progress: JSON.stringify(S.progress()), updatedAt: at, app: "english" });
      write(SYNC_KEY, { uid, syncedAt: at, dirty: rev !== mine });
    }
    setStatus("synced");
  } catch (e) {
    console.warn("Sync:", e.code || e);
    setStatus(online() ? "error" : "offline");
  }
}

function hasProgress(p) {
  return ["grammar", "vocab", "srs", "mistakes", "activity"].some(k => p[k] && Object.keys(p[k]).length) || !!p.placement;
}

// Combine two copies of progress without losing work from either.
export function merge(a, b) {
  a = a || {}; b = b || {};
  const out = {};
  const byKey = (x, y, pick) => {
    const r = { ...(x || {}) };
    for (const k in y || {}) r[k] = k in r ? pick(r[k], y[k]) : y[k];
    return r;
  };
  out.grammar = byKey(a.grammar, b.grammar, (x, y) => {
    const later = (y.at || 0) > (x.at || 0) ? y : x;
    return { ...later, best: Math.max(x.best || 0, y.best || 0), attempts: Math.max(x.attempts || 0, y.attempts || 0) };
  });
  out.vocab = byKey(a.vocab, b.vocab, (x, y) => ({ ...x, ...y, quizBest: Math.max(x.quizBest || 0, y.quizBest || 0), at: Math.max(x.at || 0, y.at || 0) }));
  out.srs = byKey(a.srs, b.srs, (x, y) => (y.reps || 0) > (x.reps || 0) || ((y.reps || 0) === (x.reps || 0) && (y.due || 0) > (x.due || 0)) ? y : x);
  out.mistakes = byKey(a.mistakes, b.mistakes, (x, y) => (y.at || 0) > (x.at || 0) ? y : x);
  out.activity = byKey(a.activity, b.activity, (x, y) => Math.max(x || 0, y || 0));
  const sa = a.streak || {}, sb = b.streak || {};
  out.streak = (sb.last || 0) > (sa.last || 0) ? sb : (sb.last || 0) < (sa.last || 0) ? sa : { last: sa.last ?? sb.last ?? null, count: Math.max(sa.count || 0, sb.count || 0) };
  out.mywords = byKey(a.mywords, b.mywords, (x, y) => (y.at || 0) > (x.at || 0) ? y : x);
  // A word deleted on one device leaves its review card on the other; drop it.
  for (const k in out.mywords) if (out.mywords[k]?.del) delete out.srs[`m|${k}`];
  out.last = a.last || b.last || null;
  const pa = a.placement, pb = b.placement;
  out.placement = pa && pb ? (String(pb.date) > String(pa.date) ? pb : pa) : pa || pb || null;
  return out;
}

// ---- start-up ----
export function start() {
  if (!isConfigured()) return;
  S.onSave(() => {
    rev++;
    const m = meta();
    if (!m.dirty) write(SYNC_KEY, { ...m, dirty: true });
    if (auth && auth.currentUser) { clearTimeout(timer); timer = setTimeout(sync, 4000); }
  });
  // Signed in before, or coming back from a sign-in redirect: load Firebase in the background.
  if ((user() || sessionStorage.getItem(REDIRECT_KEY)) && online()) firebase().catch(() => setStatus("offline"));
  addEventListener("online", () => { if (user()) firebase().then(() => sync()).catch(() => {}); });
  addEventListener("offline", () => { if (user()) setStatus("offline"); });
  document.addEventListener("visibilitychange", () => {
    if (!user() || !auth) return;
    if (document.hidden) { if (meta().dirty) { clearTimeout(timer); sync(); } }
    else sync();
  });
  if (user() && !online()) setStatus("offline");
}
