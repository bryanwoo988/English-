// Text-to-speech using the browser's built-in voices (works offline on most devices).
import { settings } from "./store.js";

let voices = [];
function loadVoices() { voices = (window.speechSynthesis?.getVoices() || []).filter(v => /^en[-_]/i.test(v.lang)); }
if ("speechSynthesis" in window) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

export const canSpeak = () => "speechSynthesis" in window;
export function englishVoices() { loadVoices(); return voices; }

export function speak(text, rate) {
  if (!canSpeak()) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-GB";
  u.rate = rate ?? settings().rate ?? 0.95;
  const pref = settings().voice;
  const v = voices.find(v => v.name === pref) || voices.find(v => /en[-_]GB/i.test(v.lang)) || voices[0];
  if (v) { u.voice = v; u.lang = v.lang; }
  speechSynthesis.speak(u);
}
