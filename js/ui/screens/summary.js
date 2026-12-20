import { h, bar, pct } from '../dom.js';
import { dayNumber } from '../../core/days.js';
import { buildBonus, buildTenseDrill } from '../../core/session.js';
import { tenseName, plural } from '../format.js';
import { confetti, play } from '../fx.js';

const list = (title, items) => (items.length
  ? h('div', {}, h('h3', {}, title), h('p', { class: 'small' }, items.join(', ')))
  : null);

function tenseBreakdown(app, sum, back) {
  const rows = Object.entries(sum.byTense).sort(([, a], [, b]) => a.correct / a.total - b.correct / b.total);
  const weak = rows.filter(([, t]) => t.missedVerbs.length);
  const drill = (tense, verbs) => app.startSession(buildTenseDrill(app.data, app.state, tense, verbs), 'drill', back);
  return [
    h('section', { class: 'card' }, h('h3', {}, 'By tense'), rows.map(([t, r]) => {
      const f = r.correct / r.total;
      return h('div', { class: 'list-row' },
        h('span', { class: 'grow' }, tenseName(app.data, t)),
        bar(f, f >= 0.8 ? '' : f >= 0.5 ? 'warn' : 'bad'),
        h('span', { class: 'small' }, `${r.correct}/${r.total}`));
    })),
    weak.length ? h('section', { class: 'card' }, h('h3', {}, 'Work on this 👇'), weak.map(([t, r]) =>
      h('div', { class: 'list-row' },
        h('div', { class: 'grow' }, h('div', {}, tenseName(app.data, t)), h('div', { class: 'small' }, `missed: ${r.missedVerbs.join(', ')}`)),
        h('button', { class: 'go', onclick: () => drill(t, r.missedVerbs) }, 'Practice ▸')))) : null,
  ];
}

// The round's result against the rival.
function fightResult({ rival, won, losses }) {
  const [title, text] = won
    ? ['🏆 ¡VICTORIA!', `You knocked out ${rival.name}${losses ? ` (after ${losses} K.O.)` : ''}.`]
    : losses
      ? ['💀 DERROTA', `${rival.name} won this round. Revancha next time: learning is never lost.`]
      : ['🥊 Sin K.O.', `${rival.name} is still standing. A few more right answers next time!`];
  return h('section', { class: `card fight-result ${won ? 'won' : ''}` }, h('h3', {}, title), h('p', { class: 'small' }, text));
}

export function summaryScreen(app, { session, sum, back = 'hoy', fight }) {
  const isHoy = session.kind === 'hoy';
  const great = sum.accuracy >= 0.8;
  const bonus = () => app.startSession(buildBonus(app.data, app.state, dayNumber()), 'bonus', 'hoy');
  // Party once the screen is on: confetti rain and a little tune.
  setTimeout(() => { confetti(null, great ? 40 : 18); play(app.state, 'finish'); }, 150);

  return h('div', { class: 'stack' },
    h('div', { class: 'hero' },
      h('div', { class: 'emoji' }, isHoy ? '🌮' : great ? '🎉' : '💪'),
      h('h1', { style: 'margin-bottom:4px' }, isHoy ? '¡Listo por hoy!' : great ? '¡Muy bien!' : '¡Buen trabajo!'),
      isHoy ? h('p', { class: 'small' }, `🔥 Streak: ${plural(app.state.streak.count, 'day', 'days')}`) : null),
    fight ? fightResult(fight) : null,
    h('div', { class: 'stats' },
      h('div', {}, h('b', {}, pct(sum.accuracy)), h('span', { class: 'small' }, 'correct')),
      isHoy
        ? h('div', {}, h('b', {}, `+${sum.newLearned}`), h('span', { class: 'small' }, 'new forms'))
        : h('div', {}, h('b', {}, `${sum.correct}/${sum.total}`), h('span', { class: 'small' }, 'answers')),
      h('div', {}, h('b', {}, sum.points), h('span', { class: 'small' }, 'points'))),
    isHoy || session.kind === 'bonus'
      ? (sum.stronger.length || sum.needsWork.length
        ? h('section', { class: 'card stack' }, list('Getting stronger 💪', sum.stronger), list('Needs work', sum.needsWork))
        : null)
      : tenseBreakdown(app, sum, back),
    h('button', { class: 'btn', onclick: () => app.go(isHoy ? 'hoy' : back), autofocus: true }, isHoy ? 'Back to Hoy' : 'Done'),
    isHoy ? h('button', { class: 'link', onclick: bonus }, 'Keep going: 10 more cards') : null,
    sum.needsWork.length ? h('p', { class: 'small center' }, 'Missed forms come back in your next Hoy.') : null);
}
