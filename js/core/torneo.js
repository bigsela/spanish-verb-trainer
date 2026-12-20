import { UNITS, TIERS, unitProgress, isUnitComplete, recommendedUnit, COMPLETE_AT } from './units.js';

// El Torneo: each Camino unit is a rival. A session is one round against the current rival;
// the rival falls for good when its unit is mastered.

// moves: the rival's two attacks; special: [animation, shout]. look: how the arena draws them.
export const RIVALS = [
  { name: 'El Gallo', hit: 12, specialChance: 0, moves: ['kick', 'peck'], special: ['flyPeck', '¡PICOTAZO VOLADOR!'],
    look: { gi: '#E2572C', skin: '#F2C49B', band: '#F4B63F', top: 'comb', size: 1 } },
  { name: 'La Cobra', hit: 13, specialChance: 0.05, moves: ['jab2', 'sweep'], special: ['flurry', '¡MORDIDA DE COBRA!'],
    look: { gi: '#2F9E7A', skin: '#E0B48A', band: '#173d30', top: 'hood', size: 1 } },
  { name: 'La Avispa', hit: 14, specialChance: 0.1, moves: ['jab2', 'kick'], special: ['flurry', '¡ENJAMBRE!'],
    look: { gi: '#F4B63F', skin: '#F2C49B', band: '#2b211b', top: 'antenna', size: 1 } },
  { name: 'El Escorpión', hit: 15, specialChance: 0.15, moves: ['kick', 'sweep'], special: ['backflip', '¡AGUIJÓN!'],
    look: { gi: '#222', skin: '#D9A877', band: '#F4B63F', top: 'mask', size: 1.05 } },
  { name: 'El Lobo', hit: 16, specialChance: 0.15, moves: ['peck', 'jab2'], special: ['flyPeck', '¡ZARPAZO!'],
    look: { gi: '#7A8290', skin: '#C9A27E', band: '#3a3f4a', top: 'ears', size: 1.05 } },
  { name: 'La Pantera', hit: 18, specialChance: 0.2, moves: ['sweep', 'kick'], special: ['backflip', '¡SALTO DE PANTERA!'],
    look: { gi: '#3b2d6b', skin: '#8B5A2B', band: '#F4B63F', top: 'ears', size: 1.08 } },
  { name: 'El Toro', hit: 20, specialChance: 0.2, moves: ['peck', 'kick'], special: ['charge', '¡EMBESTIDA!'],
    look: { gi: '#6B3E1E', skin: '#8B5A2B', band: '#6B46C1', top: 'horns', size: 1.15 } },
  { name: 'El Tiburón', hit: 22, specialChance: 0.25, moves: ['jab2', 'sweep'], special: ['charge', '¡ATAQUE DE TIBURÓN!'],
    look: { gi: '#2E6FA8', skin: '#E0B48A', band: '#FFF7EC', top: 'fin', size: 1.15 } },
  { name: 'El Halcón', hit: 24, specialChance: 0.25, moves: ['kick', 'stomp'], special: ['flyPeck', '¡PICADA!'],
    look: { gi: '#8a4a1c', skin: '#F2C49B', band: '#FFF7EC', top: 'crest', size: 1.2 } },
  { name: 'El Coloso', hit: 26, specialChance: 0.3, moves: ['stomp', 'jab2'], special: ['quake', '¡TERREMOTO!'],
    look: { gi: '#4a4a5a', skin: '#C98F6B', band: '#C2361B', top: 'bald', size: 1.35 } },
];

const MAX_HP = 100;
const SPECIAL_POWER = 1.6;

export const createFight = (rivalIndex, cardCount) => {
  const foeMax = Math.max(3, Math.ceil(cardCount * 0.75));
  return { rival: RIVALS[rivalIndex], foeMax, foeHp: foeMax, myHp: MAX_HP, combo: 0, misses: 0, won: false, losses: 0, bestCombo: 0 };
};

const moveFor = (combo) => (combo >= 8 ? 'fire' : combo >= 5 ? 'tornado' : combo >= 3 ? 'flykick' : combo === 2 ? 'kick' : 'jab');

// A right answer: your move grows with the combo.
export function hit(fight) {
  if (fight.won) return { move: 'cheer', damage: 0, ko: false };
  fight.combo += 1;
  fight.misses = 0;
  fight.bestCombo = Math.max(fight.bestCombo, fight.combo);
  const move = moveFor(fight.combo);
  const damage = move === 'fire' ? 2 : 1;
  fight.foeHp = Math.max(0, fight.foeHp - damage);
  fight.won = fight.foeHp === 0;
  return { move, damage, ko: fight.won };
}

// A wrong answer: the rival attacks; its special after 2 misses in a row or by chance.
// A K.O. counts a loss and the round starts again at full health.
export function miss(fight, rng = Math.random) {
  if (fight.won) return { move: 'stumble', special: false, damage: 0, ko: false };
  const { rival } = fight;
  fight.combo = 0;
  fight.misses += 1;
  const special = fight.misses >= 2 || rng() < rival.specialChance;
  if (special) fight.misses = 0;
  const move = special ? rival.special[0] : rival.moves[Math.floor(rng() * rival.moves.length)];
  const damage = Math.round(rival.hit * (special ? SPECIAL_POWER : 1));
  fight.myHp = Math.max(0, fight.myHp - damage);
  const ko = fight.myHp === 0;
  if (ko) {
    fight.losses += 1;
    fight.myHp = MAX_HP;
    fight.foeHp = fight.foeMax;
  }
  return { move, special, damage, ko };
}

// Belts by rivals beaten over the three tournaments (10 each).
export const BELTS = [
  { name: 'blanco', at: 0, color: '#FFFFFF' },
  { name: 'amarillo', at: 3, color: '#F4B63F' },
  { name: 'naranja', at: 6, color: '#E2572C' },
  { name: 'verde', at: 10, color: '#2F9E7A' },
  { name: 'azul', at: 15, color: '#2E6FA8' },
  { name: 'marrón', at: 22, color: '#6B3E1E' },
  { name: 'negro', at: 30, color: '#2b211b' },
];
export const beltFor = (beaten) => BELTS.findLast((b) => beaten >= b.at);

// The map: tournament (round) we're in, each rival's state, the current rival, rivals beaten, belt.
export function torneoStatus(data, state) {
  const { unit, round } = recommendedUnit(data, state);
  const current = UNITS.indexOf(unit);
  const rungs = UNITS.map((u, k) => {
    const progress = unitProgress(data, state, u, round);
    const ko = progress >= COMPLETE_AT;
    return { unit: u, rival: RIVALS[k], progress, health: ko ? 0 : 1 - progress / COMPLETE_AT, status: ko ? 'ko' : k === current ? 'now' : 'open' };
  });
  let beaten = 0;
  for (let r = 1; r <= TIERS.length; r++) beaten += UNITS.filter((u) => isUnitComplete(data, state, u, r)).length;
  return { round, current, rungs, beaten, belt: beltFor(beaten) };
}

export function recordFight(state, fight) {
  const t = state.torneo;
  if (fight.won) t.wins += 1;
  t.losses += fight.losses;
  t.bestCombo = Math.max(t.bestCombo, fight.bestCombo);
}
