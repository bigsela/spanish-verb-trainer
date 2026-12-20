import { h, bar } from '../dom.js';
import { TIERS } from '../../core/units.js';
import { buildUnitDrill } from '../../core/session.js';
import { RIVALS, torneoStatus } from '../../core/torneo.js';
import { face, ME_LOOK } from '../arena.js';
import { plural } from '../format.js';

const TORNEO_LABEL = ['Top 15 verbs', 'Verbs 16–40', 'Torneo de Campeones · all verbs'];

// The Camino as a tournament ladder: one rival per unit, the champion on top.
export function caminoScreen(app) {
  const { data, state } = app;
  const { round, rungs, beaten, belt } = torneoStatus(data, state);
  const { wins, bestCombo } = state.torneo;

  const rung = ({ unit, rival, health, status }, k) => h('button', {
    class: `rung ${status}`,
    onclick: () => app.startSession(buildUnitDrill(data, state, unit, round), 'drill', 'camino', { unit: k }),
    'aria-label': `${rival.name}: ${unit.title}, ${status === 'ko' ? 'beaten' : `${Math.round(health * 100)}% health left`}`,
  },
  h('span', { class: 'face' }, face(rival.look, 42)),
  h('span', { class: 'grow' },
    h('div', { class: 'nm' }, `${k === RIVALS.length - 1 ? '🏆 ' : ''}${rival.name}`),
    h('div', { class: 'info' }, `Pelea ${k + 1} · ${unit.title} · ${unit.subtitle}`),
    status === 'ko' ? null : bar(health)),
  status === 'ko' ? h('span', { class: 'ko' }, 'K.O.') : status === 'now' ? h('span', { class: 'fight' }, 'Pelear ▸') : null);

  return h('div', {},
    h('div', { class: 'torneo' },
      h('h1', {}, 'EL GRAN TORNEO'),
      h('div', { class: 'sub' }, `Torneo ${round} of ${TIERS.length} · ${TORNEO_LABEL[round - 1]}`),
      rungs.map(rung).reverse(),
      h('div', { class: 'me-card' },
        h('span', { class: 'face' }, face({ ...ME_LOOK, belt: belt.color }, 34)),
        h('div', {},
          h('b', {}, `Tú · cinturón ${belt.name}`),
          h('div', {}, `${plural(beaten, 'rival', 'rivals')} beaten · ${plural(wins, 'round', 'rounds')} won · best combo ${bestCombo}`)),
        h('span', { class: 'belt', style: `background:${belt.color}` }))),
    h('p', { class: 'small center', style: 'margin-top:14px' },
      'Each rival is a unit. Their health is what you still have to learn: they fall when 80% of the unit is solid. Tap any rival to train.'));
}
