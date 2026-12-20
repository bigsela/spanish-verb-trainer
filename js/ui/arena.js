import { h } from './dom.js';
import { RIVALS } from '../core/torneo.js';

// The fight above the question card: two cartoon fighters drawn in SVG, animated per answer.
// Coordinates are in the stage's 340×210 viewBox; the stage keeps that shape inside the arena.

const NS = 'http://www.w3.org/2000/svg';
const W = 340;
const H = 210;
const GROUND = 166;
const ME_HOME = 95;
const FOE_HOME = 250;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const pickOne = (list) => list[Math.floor(Math.random() * list.length)];
const wait = (ms) => new Promise((r) => setTimeout(r, calm() ? 0 : ms));

function svg(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  parent?.appendChild(e);
  return e;
}

// Angles in degrees: 0 = limb pointing down, negative = forward.
const POSES = {
  guard: { lean: 6, aF: -40, eF: -115, aB: -15, eB: -125, lF: -22, kF: 14, lB: 22, kB: 6 },
  jab: { lean: 14, aF: -92, eF: -4, aB: -10, eB: -130, lF: -28, kF: 10, lB: 30, kB: 0 },
  chamber: { lean: -6, lF: -95, kF: 110, lB: 8, kB: 4, aF: -30, eF: -120, aB: 10, eB: -120 },
  kick: { lean: -18, lF: -100, kF: 0, lB: 12, kB: 4, aF: -20, eF: -110, aB: 30, eB: -90 },
  tuck: { lean: -4, lF: -100, kF: 120, lB: -70, kB: 130, aF: -50, eF: -110, aB: -30, eB: -110 },
  flykick: { lean: -14, lF: -88, kF: 0, lB: 50, kB: 110, aF: -150, eF: -20, aB: 40, eB: -60 },
  hurt: { lean: -28, aF: 30, eF: -40, aB: 60, eB: -20, lF: -10, kF: 20, lB: 30, kB: 10 },
  down: { lean: -80, aF: -170, eF: 0, aB: -160, eB: 0, lF: -80, kF: 0, lB: -70, kB: 10 },
  win: { lean: 0, aF: -175, eF: -10, aB: -170, eB: -15, lF: -15, kF: 5, lB: 15, kB: 5 },
  headbutt: { lean: 55, aF: 40, eF: -60, aB: 60, eB: -40, lF: -40, kF: 20, lB: 40, kB: 10 },
  sweep: { lean: 20, lF: -82, kF: 0, lB: 60, kB: 120, aF: 40, eF: -90, aB: -20, eB: -100 },
  taunt: { lean: -10, aF: -100, eF: -100, aB: -130, eB: -60, lF: -20, kF: 10, lB: 20, kB: 5 },
};
const STAND = { ...POSES.guard, x: 0, y: 0, rot: 0, spin: 1 };

// What sits on each fighter's head.
const TOPS = {
  band: (g, look) => { svg('rect', { x: -11, y: -67, width: 26, height: 6, rx: 3, fill: look.band }, g); svg('path', { d: 'M-11 -64 l-12 -2 l4 8z', fill: look.band }, g); },
  comb: (g) => svg('path', { d: 'M-6 -70 q3 -12 7 -2 q3 -12 7 -1 q4 -9 5 3z', fill: '#C2361B', stroke: '#2b211b', 'stroke-width': 1.5 }, g),
  hood: (g, look) => svg('path', { d: 'M-12 -56 q0 -22 16 -18 q14 4 10 22 l-4 -6 q-6 -10 -16 -4z', fill: look.gi, stroke: '#2b211b', 'stroke-width': 2 }, g),
  mask: (g, look) => svg('rect', { x: -11, y: -63, width: 26, height: 8, rx: 3, fill: look.band }, g),
  horns: (g) => svg('path', { d: 'M-8 -68 q-10 -6 -10 -14 M12 -68 q8 -6 8 -14', stroke: '#FFF7EC', 'stroke-width': 5, 'stroke-linecap': 'round', fill: 'none' }, g),
  bald: (g) => svg('path', { d: 'M-6 -52 q8 6 16 0', stroke: '#2b211b', 'stroke-width': 2, fill: 'none' }, g),
  antenna: (g) => {
    svg('path', { d: 'M-2 -70 q-4 -10 -10 -12 M6 -70 q2 -10 8 -13', stroke: '#2b211b', 'stroke-width': 2, fill: 'none' }, g);
    svg('circle', { cx: -12, cy: -82, r: 3, fill: '#2b211b' }, g);
    svg('circle', { cx: 14, cy: -83, r: 3, fill: '#2b211b' }, g);
  },
  ears: (g, look) => svg('path', { d: 'M-9 -66 l-3 -14 l10 8z M7 -70 l6 -13 l3 14z', fill: look.gi, stroke: '#2b211b', 'stroke-width': 2, 'stroke-linejoin': 'round' }, g),
  fin: (g, look) => svg('path', { d: 'M-6 -69 q4 -18 16 -20 q-6 10 -4 21z', fill: look.gi, stroke: '#2b211b', 'stroke-width': 2, 'stroke-linejoin': 'round' }, g),
  crest: (g) => svg('path', { d: 'M4 -71 q-10 -8 -22 -4 q8 2 10 6 q-8 0 -14 6 q10 -2 14 2z', fill: '#FFF7EC', stroke: '#2b211b', 'stroke-width': 1.5 }, g),
};

// A fighter: hip at local (0,0); limbs rotate around their joints.
function makeFighter(look, facing, parent) {
  const root = svg('g', {}, parent);
  const shadow = svg('ellipse', { rx: 22, ry: 4, fill: 'rgba(0,0,0,.3)' }, root);
  const body = svg('g', {}, root);
  const legColor = look.gi === '#222' ? '#333' : '#fff';
  const limb = (g0, y, len, w, color, end) => {
    const g = svg('g', {}, g0);
    const line = (p, y1, c) => {
      svg('line', { x1: 0, y1, x2: 0, y2: y1 + len, stroke: '#2b211b', 'stroke-width': w + 3, 'stroke-linecap': 'round' }, p);
      svg('line', { x1: 0, y1, x2: 0, y2: y1 + len, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, p);
    };
    line(g, y, color);
    const lower = svg('g', {}, g);
    line(lower, y + len, end === 'fist' ? look.skin : color);
    if (end === 'fist') svg('circle', { cx: 0, cy: y + len * 2 + 2, r: 6, fill: look.band, stroke: '#2b211b', 'stroke-width': 2 }, lower);
    else svg('ellipse', { cx: 4, cy: y + len * 2 + 2, rx: 7, ry: 4, fill: look.skin, stroke: '#2b211b', 'stroke-width': 2 }, lower);
    return [g, lower, y, len];
  };
  const parts = {};
  parts.legB = limb(body, 0, 20, 9, legColor);
  const upper = svg('g', {}, body);
  parts.upper = upper;
  parts.armB = limb(upper, -38, 15, 7, look.gi, 'fist');
  svg('rect', { x: -13, y: -46, width: 26, height: 48, rx: 10, fill: look.gi, stroke: '#2b211b', 'stroke-width': 2.5 }, upper);
  svg('path', { d: 'M-8 -44 L0 -26 L8 -44', fill: 'none', stroke: 'rgba(255,255,255,.5)', 'stroke-width': 2 }, upper);
  svg('rect', { x: -13, y: -10, width: 26, height: 6, fill: look.belt ?? '#2b211b', stroke: '#2b211b', 'stroke-width': look.belt ? 1 : 0 }, upper);
  const head = svg('g', {}, upper);
  svg('circle', { cx: 2, cy: -58, r: 13, fill: look.skin, stroke: '#2b211b', 'stroke-width': 2.5 }, head);
  TOPS[look.top]?.(head, look);
  svg('circle', { cx: 9, cy: -59, r: 2.2, fill: '#2b211b' }, head);
  svg('path', { d: 'M4 -50 q4 2 8 0', stroke: '#2b211b', 'stroke-width': 2, fill: 'none' }, head);
  parts.legF = limb(body, 0, 20, 9, legColor);
  parts.armF = limb(upper, -38, 15, 7, look.gi, 'fist');
  return { root, body, shadow, parts, facing, home: 0, size: look.size ?? 1, pose: { ...STAND } };
}

function draw(f) {
  const p = f.pose;
  f.root.setAttribute('transform', `translate(${f.home + p.x * f.facing} ${GROUND}) scale(${f.facing * p.spin * f.size} ${f.size})`);
  f.shadow.setAttribute('transform', `scale(${1 - Math.min(-p.y, 60) / 120})`);
  f.body.setAttribute('transform', `translate(0 ${-44 + p.y / f.size}) rotate(${p.rot} 0 -20)`);
  f.parts.upper.setAttribute('transform', `rotate(${p.lean} 0 0)`);
  const set = ([g, lower, y, len], a, e) => {
    g.setAttribute('transform', `rotate(${a} 0 ${y})`);
    lower.setAttribute('transform', `rotate(${e} 0 ${y + len})`);
  };
  set(f.parts.armF, p.aF, p.eF);
  set(f.parts.armB, p.aB, p.eB);
  set(f.parts.legF, p.lF, p.kF);
  set(f.parts.legB, p.lB, p.kB);
}

const ease = (t) => 1 - (1 - t) ** 3;
function to(f, target, ms) {
  const from = { ...f.pose };
  const goal = { ...from, ...target };
  if (calm()) {
    Object.assign(f.pose, goal);
    draw(f);
    return Promise.resolve();
  }
  return new Promise((done) => {
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      for (const k of Object.keys(goal)) f.pose[k] = from[k] + (goal[k] - from[k]) * ease(t);
      draw(f);
      if (t < 1) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step);
  });
}

// A rival's (or your) head, for the tournament map: the same drawing, cropped.
export function face(look, px) {
  const el = svg('svg', { viewBox: `-18 ${GROUND - 134} 52 52`, width: px, height: px, 'aria-hidden': 'true' });
  draw(makeFighter({ ...look, size: 1 }, 1, el));
  return el;
}

export const ME_LOOK = { gi: '#fff', skin: '#F2C49B', band: '#C2361B', top: 'band', size: 1 };

// opts: { rivalIndex, fight (from createFight), belt (colour) }. Returns { el, settled(), hit(result), miss(result) }.
export function createArena({ rivalIndex, fight, belt }) {
  const rival = RIVALS[rivalIndex];
  const stage = svg('svg', { class: 'stage', viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' });
  const fx = h('div', { class: 'stage-box' }, stage);
  const myBar = h('i', {});
  const foeBar = h('i', {});
  const comboEl = h('div', { class: 'combo' });
  const el = h('div', { class: 'arena', role: 'img', 'aria-label': `Fight against ${rival.name}` },
    h('div', { class: 'sun' }), h('div', { class: 'crowd' }),
    fx,
    h('div', { class: 'hud' },
      h('span', {}, 'TÚ'), h('span', { class: 'hpb' }, myBar),
      h('span', { class: 'hpb r' }, foeBar), h('span', {}, rival.name.toUpperCase())),
    comboEl,
    h('div', { class: 'trail' }, `PELEA ${rivalIndex + 1}/${RIVALS.length} `,
      RIVALS.map((_, k) => h('i', { class: k < rivalIndex ? 'done' : k === rivalIndex ? 'now' : '' })), ' 🏆'));

  const me = makeFighter({ ...ME_LOOK, belt }, 1, stage);
  me.home = ME_HOME;
  const foe = makeFighter(rival.look, -1, stage);
  foe.home = FOE_HOME;
  draw(me);
  draw(foe);

  // HUD shows a snapshot taken when the answer came in, updated when the blow lands.
  const snap = () => ({ myHp: fight.myHp, foeHp: fight.foeHp, foeMax: fight.foeMax, combo: fight.combo });
  function hud(s) {
    myBar.style.width = `${s.myHp}%`;
    foeBar.style.width = `${(s.foeHp / s.foeMax) * 100}%`;
    comboEl.textContent = s.combo > 1 ? `COMBO ×${s.combo}` : '';
  }
  hud(snap());

  // Effects at stage coordinates.
  function at(cls, x, y, text = '', color) {
    const d = h('div', { class: cls }, text);
    d.style.left = `${(x / W) * 100}%`;
    d.style.top = `${(y / H) * 100}%`;
    if (color) d.style.color = color;
    d.addEventListener('animationend', () => d.remove());
    fx.append(d);
    return d;
  }
  const word = (text, x, y, color) => !calm() && at('ar-word', x, y, text, color);
  const star = (x, y) => !calm() && at('ar-star', x, y);
  const wave = (x) => !calm() && at('ar-wave', x, GROUND - 6);
  const title = (text) => at('ar-title', W / 2, H * 0.45, text);
  const restart = (node, cls) => { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); };
  const shake = () => !calm() && restart(el, 'shake');
  const flash = () => !calm() && restart(fx, 'flash');
  function dizzy(x, y) {
    if (calm()) return;
    for (let k = 0; k < 3; k++) at('ar-dizzy', x, y, '⭐').style.animationDelay = `${k * 0.12}s`;
  }

  // Breathing while idle; stops once the arena leaves the page.
  let busy = false;
  let tick = 0;
  let shown = false;
  (function idle() {
    if (shown && !el.isConnected) return;
    shown ||= el.isConnected;
    tick += 1;
    if (!busy && !calm()) {
      for (const f of [me, foe]) {
        if (f.down) continue;
        f.pose.y = Math.sin(tick / 9 + (f === foe ? 1 : 0)) * 2.5;
        draw(f);
      }
    }
    requestAnimationFrame(idle);
  })();

  // Answers can come faster than the animations: play them one after another.
  let queue = Promise.resolve();
  const enqueue = (fn) => {
    queue = queue.then(async () => { busy = true; await fn(); busy = false; }).catch((e) => { busy = false; console.error(e); });
  };

  const HIT_X = 210;
  const HIT_Y = 140;
  const MY_MOVES = {
    jab: async () => { word('¡GOLPE!', 175, 75); await to(me, { ...POSES.jab, x: 60 }, 110); star(HIT_X - 8, HIT_Y - 40); },
    kick: async () => {
      word('¡PATADA!', 175, 75);
      await to(me, { ...POSES.chamber, x: 45 }, 120);
      await to(me, { ...POSES.kick, x: 55 }, 90); star(HIT_X - 5, HIT_Y - 15);
    },
    flykick: async () => {
      word('¡PATADA VOLADORA!', 170, 60);
      await to(me, { ...POSES.tuck, x: 20, y: -55 }, 220);
      await to(me, { ...POSES.flykick, x: 65, y: -30 }, 130); star(HIT_X, HIT_Y - 25); shake();
    },
    tornado: async () => {
      word('¡TORNADO!', 170, 60);
      await to(me, { ...POSES.tuck, x: 30, y: -50, spin: -1 }, 200);
      await to(me, { spin: 1, x: 55 }, 160);
      await to(me, { ...POSES.flykick, x: 70, y: -30 }, 110); star(HIT_X + 5, HIT_Y - 25); shake();
    },
    fire: async () => {
      flash(); word('¡PUÑO DE FUEGO!', 170, 70, '#fff');
      await to(me, { ...POSES.guard, x: 70, lean: 25 }, 180);
      for (let k = 0; k < 4; k++) {
        await to(me, { ...POSES.jab, x: 75, aF: k % 2 ? -92 : -80 }, 60);
        star(HIT_X + 5, HIT_Y - 10 + k * 6); word('🔥', HIT_X + 10, HIT_Y - 20 - k * 8);
        await to(me, { ...POSES.guard, x: 72 }, 50);
      }
      shake(); flash();
      await to(me, { ...POSES.flykick, x: 85, y: -40 }, 160); star(HIT_X + 10, HIT_Y - 30);
    },
  };

  // Rival attacks return how you get hit: 'push', 'trip' or 'launch'.
  const FOE_MOVES = {
    kick: async () => { await to(foe, { ...POSES.chamber, x: 70 }, 140); await to(foe, { ...POSES.kick, x: 85 }, 90); return 'push'; },
    peck: async () => { await to(foe, { ...POSES.guard, x: 40, lean: -20 }, 160); await to(foe, { ...POSES.headbutt, x: 100 }, 110); return 'push'; },
    jab2: async () => {
      for (const x of [80, 88]) { await to(foe, { ...POSES.jab, x }, 80); star(130, 95); await to(foe, { ...POSES.guard, x: x - 10 }, 70); }
      return 'push';
    },
    sweep: async () => { await to(foe, { ...POSES.guard, x: 60, y: 10 }, 140); await to(foe, { ...POSES.sweep, x: 75, y: 22 }, 120); return 'trip'; },
    stomp: async () => { await to(foe, { ...POSES.tuck, x: 40, y: -60 }, 260); await to(foe, { ...POSES.guard, x: 55, y: 0 }, 120); wave(150); return 'launch'; },
    flyPeck: async () => { await to(foe, { ...POSES.tuck, x: 20, y: -60, rot: -40 }, 220); await to(foe, { ...POSES.headbutt, x: 105, y: -20, rot: 0 }, 140); return 'push'; },
    flurry: async () => {
      for (let k = 0; k < 5; k++) { await to(foe, { ...POSES.jab, x: 85, aF: k % 2 ? -95 : -75 }, 55); star(128, 85 + k * 8); await to(foe, { ...POSES.guard, x: 80 }, 45); }
      await to(foe, { ...POSES.sweep, x: 85, y: 22 }, 110); return 'trip';
    },
    backflip: async () => {
      await to(foe, { ...POSES.tuck, x: -10, y: -70, rot: -360 }, 420);
      foe.pose.rot = 0;
      await to(foe, { ...POSES.flykick, x: 95, y: -25 }, 140); return 'launch';
    },
    charge: async () => {
      word('💨', 260, 150);
      await to(foe, { ...POSES.headbutt, x: -20 }, 200);
      await to(foe, { ...POSES.headbutt, x: 120 }, 220); return 'launch';
    },
    quake: async () => {
      await to(foe, { ...POSES.tuck, x: 30, y: -90 }, 380);
      await to(foe, { ...POSES.guard, x: 50, y: 0 }, 110); wave(160); shake(); flash();
      await wait(150); wave(130); return 'launch';
    },
  };

  async function knockOut(s) {
    foe.down = true;
    await to(foe, { ...POSES.hurt, x: -40 }, 140);
    await to(foe, { ...POSES.down, x: -70, y: 30, rot: -90 }, 500);
    shake(); title('¡K.O.!');
    await to(me, { ...POSES.win, x: 0, y: 0, rot: 0, spin: 1 }, 300);
    for (let k = 0; k < 2; k++) { await to(me, { y: -30 }, 200); await to(me, { y: 0 }, 200); }
    await wait(500); title('¡VICTORIA!');
    hud(s);
  }

  async function defeat() {
    me.down = true;
    await to(me, { ...POSES.down, x: -50, y: 30, rot: -90 }, 450);
    shake(); title('¡K.O.!');
    await to(foe, { ...POSES.taunt, x: 0, y: 0, rot: 0 }, 300);
    for (let k = 0; k < 2; k++) { await to(foe, { y: -25 }, 180); await to(foe, { y: 0 }, 180); }
    await wait(300); title('DERROTA');
    await wait(1300); title('¡REVANCHA!');
    me.down = false;
    await Promise.all([to(me, STAND, 400), to(foe, STAND, 400)]);
  }

  return {
    el,
    // Resolves when every queued animation has played.
    settled: () => queue,
    // result from hit(fight)
    hit(result) {
      const s = snap();
      enqueue(async () => {
        if (result.move === 'cheer') {
          await to(me, { ...POSES.win, y: -25 }, 180); await to(me, { y: 0 }, 180);
          return;
        }
        await MY_MOVES[result.move]();
        hud(s);
        if (result.ko) return knockOut(s);
        await to(foe, { ...POSES.hurt, x: result.move === 'jab' || result.move === 'kick' ? -18 : -40 }, 140);
        await Promise.all([to(foe, { ...POSES.guard, x: 0 }, 380), to(me, STAND, 280)]);
      });
    },
    // result from miss(fight)
    miss(result) {
      const s = snap();
      enqueue(async () => {
        if (result.move === 'stumble') {
          word('¡UY!', ME_HOME, 70, '#fff');
          await to(me, { ...POSES.hurt, x: -10 }, 150); await to(me, { ...POSES.win, x: 0 }, 250);
          return;
        }
        if (result.special) { word(rival.special[1], 170, 45, '#fff'); flash(); }
        const how = await FOE_MOVES[result.move]();
        star(118, how === 'trip' ? 155 : 115); shake();
        word(pickOne(['¡AY!', '¡UF!', '¡OUCH!', '¡ÑAM!']), ME_HOME, 70, '#fff');
        hud(result.ko ? { ...s, myHp: 0 } : s);
        if (how === 'trip') { await to(me, { ...POSES.down, x: -10, y: 22, rot: -70 }, 180); await wait(250); }
        else if (how === 'launch') { await to(me, { ...POSES.hurt, x: -45, y: -45, rot: -30 }, 200); await to(me, { ...POSES.hurt, x: -55, y: 0, rot: 0 }, 180); }
        else await to(me, { ...POSES.hurt, x: -30 }, 150);
        if (result.ko) { await defeat(); hud(s); return; }
        dizzy(ME_HOME, 60);
        await Promise.all([to(foe, STAND, 400), wait(450).then(() => to(me, STAND, 300))]);
      });
    },
  };
}
