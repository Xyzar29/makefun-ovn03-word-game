// audio.js — tiny WebAudio bleeps, generated in code: no sound files,
// no network. Created lazily on the first user gesture so browsers
// allow it; a mute toggle lives on every screen.

let ctx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function audioContext() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function beep(freq, startAt, length, type, gain) {
  if (muted) return;
  const ac = audioContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0.0001, ac.currentTime + startAt);
  amp.gain.exponentialRampToValueAtTime(gain, ac.currentTime + startAt + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + startAt + length);
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start(ac.currentTime + startAt);
  osc.stop(ac.currentTime + startAt + length + 0.05);
}

export function playClick() {
  beep(660, 0, 0.07, "triangle", 0.08);
}

export function playSold() {
  beep(523, 0, 0.1, "triangle", 0.12);
  beep(784, 0.09, 0.16, "triangle", 0.12);
}

export function playWrong() {
  beep(160, 0, 0.18, "sawtooth", 0.07);
}

export function playWin() {
  [523, 659, 784, 1047].forEach((freq, i) => beep(freq, i * 0.11, 0.18, "triangle", 0.12));
}

export function playTick() {
  beep(880, 0, 0.05, "square", 0.04);
}
