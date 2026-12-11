// Sign in with Google (Google Identity Services, all in the browser).
// Signing in only shows who is using the app: the name, email and picture
// from the Google account. Progress still lives in this browser, and the app
// works the same signed in, signed out or offline.
import { GOOGLE_CLIENT_ID } from "./config.js";

const KEY = "eiu-account-v1";
const GIS_SRC = "https://accounts.google.com/gsi/client";

export const isConfigured = () =>
  /\.apps\.googleusercontent\.com$/.test(GOOGLE_CLIENT_ID) && !GOOGLE_CLIENT_ID.startsWith("PASTE_");

// The signed-in user, kept between visits: { name, email, picture, sub, at } or null.
export function user() {
  try { const u = JSON.parse(localStorage.getItem(KEY)); return u && u.sub ? u : null; } catch (e) { return null; }
}

const listeners = new Set();
export function onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
const changed = () => listeners.forEach(fn => { try { fn(user()); } catch (e) { /* ignore */ } });

// Read the profile out of Google's ID token. Only the profile is kept, never the token.
function profileFrom(credential) {
  const part = credential.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  const json = decodeURIComponent(atob(part).split("").map(c => "%" + c.charCodeAt(0).toString(16).padStart(2, "0")).join(""));
  const p = JSON.parse(json);
  if (p.aud !== GOOGLE_CLIENT_ID) throw new Error("Sign-in was for another app");
  return { sub: p.sub, name: p.name || p.email || "", email: p.email || "", picture: p.picture || "", at: Date.now() };
}

let gisPromise = null;
function loadGis() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google);
  if (!gisPromise) gisPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = GIS_SRC; s.async = true; s.defer = true;
    s.onload = () => window.google?.accounts?.id ? resolve(window.google) : reject(new Error("Google sign-in did not load"));
    s.onerror = () => { gisPromise = null; s.remove(); reject(new Error("Google sign-in did not load")); };
    document.head.appendChild(s);
  });
  return gisPromise;
}

let initialised = false;
let onError = null;
async function ready() {
  const google = await loadGis();
  if (!initialised) {
    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      auto_select: false,
      cancel_on_tap_outside: true,
      callback: res => {
        try {
          localStorage.setItem(KEY, JSON.stringify(profileFrom(res.credential)));
          changed();
        } catch (e) { onError && onError(e); }
      }
    });
    initialised = true;
  }
  return google;
}

// Draw Google's own "Sign in with Google" button into el.
export async function renderButton(el, { lang = "en", dark = false, onFail } = {}) {
  onError = onFail || null;
  const google = await ready();
  el.innerHTML = "";
  google.accounts.id.renderButton(el, {
    type: "standard",
    theme: dark ? "filled_black" : "outline",
    size: "large",
    shape: "pill",
    text: "signin_with",
    logo_alignment: "left",
    width: Math.min(360, Math.max(200, Math.floor(el.clientWidth || 300))),
    locale: lang === "zh" ? "zh_CN" : "en"
  });
}

// Forget the user on this device. Google won't sign them back in by itself.
export function signOut() {
  localStorage.removeItem(KEY);
  try { window.google?.accounts?.id?.disableAutoSelect(); } catch (e) { /* ignore */ }
  changed();
}
