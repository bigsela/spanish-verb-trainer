import { h, bar, pct } from '../dom.js';
import { dayNumber } from '../../core/days.js';
import { buildHoy } from '../../core/session.js';
import { unitProgress, UNITS } from '../../core/units.js';
import { RIVALS } from '../../core/torneo.js';
import { face } from '../arena.js';
import { displayStreak } from '../../core/streak.js';
import { plural } from '../format.js';

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
// Day 0 of dayNumber() was a Thursday; Monday = 0.
const weekdayIndex = (day) => (day + 3) % 7;

export function hoyScreen(app) {
  const { data, state } = app;
  const today = dayNumber();
  const streak = displayStreak(state.streak, today);
  const doneToday = state.streak.lastDay === today;
  const { cards, reviewCount, newCount, unit, round } = buildHoy(data, state, today);
  const progress = unitProgress(data, state, unit, round);
  const rival = RIVALS[UNITS.indexOf(unit)];
  const monday = today - weekdayIndex(today);

  const start = () => app.startSession(cards, doneToday ? 'bonus' : 'hoy');

  return h('div', {},
    h('div', { class: 'row' },
      h('span', { class: 'small' }, state.profile.name ? `¡Hola, ${state.profile.name}!` : '¡Hola!'),
      h('div', { class: 'row' },
        h('span', { class: 'pill', title: 'Days in a row' }, `🔥 ${plural(streak, 'día', 'días')}`),
        h('button', { class: 'icon-btn', 'aria-label': 'Settings', onclick: () => app.go('settings') }, '⚙️'))),
    h('h1', {}, 'Hoy'),

    h('section', { class: 'card' },
      h('h3', {}, doneToday ? '✓ Done for today. ¡Muy bien!' : 'Today’s practice · ~10 min'),
      h('p', { class: 'small' }, doneToday
        ? 'Your streak is safe. Want a few more?'
        : [reviewCount ? `${reviewCount} to review` : 'Nothing to review', newCount ? ` · ${newCount} new` : ''].join('')),
      h('div', { class: 'spacer' }),
      h('button', { class: doneToday ? 'btn gold' : 'btn', onclick: start, disabled: !cards.length, autofocus: true },
        doneToday ? 'Practice more' : 'Empezar ▸')),

    h('button', { class: 'card card-link', onclick: () => app.go('camino'), 'aria-label': 'Open the tournament' },
      h('div', { class: 'row' },
        h('span', { class: 'rival-face' }, face(rival.look, 40)),
        h('div', { class: 'grow' },
          h('h3', {}, `🥊 Next rival: ${rival.name}`),
          h('p', { class: 'small' }, `Pelea ${UNITS.indexOf(unit) + 1} · ${unit.title} · ${unit.subtitle}${round > 1 ? ` · Torneo ${round}` : ''}`)),
        h('span', { class: 'small' }, pct(progress))),
      h('div', { class: 'spacer' }),
      bar(progress)),

    h('section', { class: 'card' },
      h('div', { class: 'row' },
        h('h3', {}, 'This week'),
        state.streak.freezes ? h('span', { class: 'small', title: 'Covers a missed day automatically' }, `❄️ ${plural(state.streak.freezes, 'freeze', 'freezes')}`) : null),
      h('div', { class: 'week' }, WEEKDAYS.map((d, k) => h('span', {
        class: [state.practiceDays.includes(monday + k) ? 'on' : '', monday + k === today ? 'today' : ''].join(' ').trim(),
      }, d)))));
}
