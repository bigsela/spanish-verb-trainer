import { h, bar, pct } from '../dom.js';
import { UNITS, unitProgress, recommendedUnit, TIERS, COMPLETE_AT } from '../../core/units.js';
import { buildUnitDrill } from '../../core/session.js';

const ROUND_LABEL = ['Top 15 verbs', 'Verbs 16–40', 'All verbs'];

export function caminoScreen(app) {
  const { data, state } = app;
  const { unit: next, round } = recommendedUnit(data, state);
  const verbCount = data.verbs.length;

  return h('div', {},
    h('h1', { style: 'margin-bottom:2px' }, 'Camino'),
    h('p', { class: 'small' }, `Round ${round} of ${TIERS.length} · ${ROUND_LABEL[round - 1]} · ${verbCount} verbs in total`),
    UNITS.map((unit, k) => {
      const progress = unitProgress(data, state, unit, round);
      const status = progress >= COMPLETE_AT ? 'done' : unit === next ? 'next' : progress > 0 ? 'started' : 'new';
      const badge = { done: '✓ done', next: 'next up', started: pct(progress), new: 'new' }[status];
      return h('button', {
        class: `unit ${status}`,
        onclick: () => app.startSession(buildUnitDrill(data, state, unit, round), 'drill'),
      },
      h('span', { class: 'num' }, status === 'done' ? '✓' : k + 1),
      h('span', { class: 'grow' },
        h('div', { style: 'font-weight:800' }, unit.title),
        h('div', { class: 'small' }, unit.subtitle),
        status === 'started' || status === 'next' ? bar(progress) : null),
      h('span', { class: `badge ${status === 'done' ? 'done' : status === 'next' ? 'next' : ''}` }, badge));
    }),
    h('p', { class: 'small center', style: 'margin-top:14px' }, 'Tap any unit to practice it. A unit is done when 80% of its forms are solid.'));
}
