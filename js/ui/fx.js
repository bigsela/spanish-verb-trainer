import { h } from './dom.js';

// Fun feedback: emoji confetti, floating points, cheers, and tiny sounds made in the browser (no audio files).

const pickOne = (list) => list[Math.floor(Math.random() * list.length)];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const CHEERS = ['¡Olé!', '¡Eso es!', '¡Genial!', '¡Perfecto!', '¡Muy bien!', '¡Bravo!', '¡Qué crack!', '¡Exacto!'];
const OOPS = ['¡Ay, caramba! 😬', '¡Uy! 🙈', 'Casi… 🤏', '¡Ups! 🫣', '¡Ay, no! 😵', '¡Qué lástima! 🥲', '¡Madre mía! 🤦'];
const FLOPS = ['🥴', '🙃', '💥', '🫠', '😵‍💫', '🌵'];
const PARTY = ['🎉', '⭐', '🌮', '🌶️', '✨', '💃', '🥑', '🪅'];
const COMBOS = { 3: '¡Tres seguidas! ✨', 5: '¡En fuego! 🔥', 10: '¡Imparable! 🚀', 15: '¡Leyenda! 👑' };

export const cheer = () => pickOne(CHEERS);
export const oops = () => pickOne(OOPS);
export const comboText = (n) => COMBOS[n] ?? (n > 15 && n % 5 === 0 ? `¡${n} seguidas! 👑` : null);

// One short-lived effect element at a screen point, removed when its animation ends.
function spawn(x, y, text, cls, vars = {}) {
  const el = h('span', { class: `fx ${cls}`, 'aria-hidden': true }, text);
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v);
  el.addEventListener('animationend', () => el.remove());
  document.body.append(el);
}

const centerOf = (el) => {
  const r = el.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
};

// Emoji burst from an element (or rain from the top of the screen when `from` is null).
export function confetti(from, count = 14) {
  if (calm()) return;
  for (let k = 0; k < count; k++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 80 + Math.random() * 120;
    const [x, y] = from ? centerOf(from) : [Math.random() * innerWidth, -30];
    spawn(x, y, pickOne(PARTY), from ? 'fx-burst' : 'fx-rain', {
      '--dx': `${from ? Math.cos(angle) * dist : (Math.random() - 0.5) * 80}px`,
      '--dy': `${from ? Math.sin(angle) * dist - 40 : innerHeight + 60}px`,
      '--rot': `${(Math.random() - 0.5) * 720}deg`,
      animationDelay: `${from ? 0 : Math.random() * 700}ms`,
    });
  }
}

// "+15" floating up from an element.
export function floatUp(from, text) {
  const [x, y] = centerOf(from);
  spawn(x, y - 20, text, 'fx-float');
}

// A big emoji that pops up and falls off the screen, spinning.
export function flop(from) {
  if (calm()) return;
  const [x, y] = centerOf(from);
  spawn(x, y, pickOne(FLOPS), 'fx-flop');
}

// Big centered text for streaks.
export function banner(text) {
  spawn(innerWidth / 2, innerHeight * 0.35, text, 'fx-banner');
}

// ---- sound ----

let audio;

function note(ctx, freq, start, dur, { type = 'triangle', gain = 0.18, slideTo, vibrato } = {}) {
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.linearRampToValueAtTime(slideTo, t + dur);
  if (vibrato) {
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 7;
    depth.gain.value = vibrato;
    lfo.connect(depth).connect(osc.frequency);
    lfo.start(t);
    lfo.stop(t + dur);
  }
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

const SOUNDS = {
  correct: (ctx) => { note(ctx, 784, 0, 0.12); note(ctx, 1175, 0.08, 0.22); },
  combo: (ctx) => [523, 659, 784, 1047].forEach((f, k) => note(ctx, f, k * 0.08, k === 3 ? 0.35 : 0.12)),
  // "wah-wah": a little sad trombone
  wrong: (ctx) => {
    const opts = { type: 'sawtooth', gain: 0.07 };
    note(ctx, 330, 0, 0.22, { ...opts, slideTo: 311 });
    note(ctx, 294, 0.24, 0.5, { ...opts, slideTo: 262, vibrato: 6 });
  },
  finish: (ctx) => [523, 659, 784, 659, 784, 1047].forEach((f, k) => note(ctx, f, k * 0.11, k === 5 ? 0.5 : 0.14)),
};

export function play(state, name) {
  if (!state.settings.sound) return;
  try {
    audio ??= new AudioContext();
    audio.resume();
    SOUNDS[name](audio);
  } catch {
    // No sound support: stay silent.
  }
}
