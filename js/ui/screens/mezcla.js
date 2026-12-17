import { h } from '../dom.js';
import { buildMezcla } from '../../core/session.js';

const POOLS = [[25, 'Top 25'], [50, 'Top 50'], [Infinity, 'All']];
const LENGTHS = [10, 20, 30];

function segmented(options, value, onPick) {
  return h('div', { class: 'seg' }, options.map(([v, label]) =>
    h('button', { type: 'button', 'aria-pressed': v === value, onclick: () => onPick(v) }, label)));
}

export function mezclaScreen(app) {
  const { data, state } = app;
  // Infinity doesn't survive JSON, so "All" is stored as null.
  const choice = { ...state.mezcla, pool: state.mezcla.pool ?? Infinity };
  const root = h('div', {});

  function save() {
    state.mezcla = { ...choice, pool: Number.isFinite(choice.pool) ? choice.pool : null };
    app.save();
    render();
  }

  function toggle(tense) {
    const on = choice.tenses.includes(tense);
    if (on && choice.tenses.length === 1) return;
    choice.tenses = on ? choice.tenses.filter((t) => t !== tense) : [...choice.tenses, tense];
    save();
  }

  function render() {
    root.replaceChildren(
      h('h1', { style: 'margin-bottom:2px' }, 'Mezcla'),
      h('p', { class: 'small' }, 'Practice several tenses at once, all verbs open.'),
      h('div', { class: 'spacer' }),
      h('section', { class: 'card' }, h('h3', {}, 'Tenses'),
        h('div', { class: 'chips' }, Object.entries(data.tenses).map(([id, t]) =>
          h('button', { class: 'toggle', 'aria-pressed': choice.tenses.includes(id), onclick: () => toggle(id) }, t.name)))),
      h('section', { class: 'card' }, h('h3', {}, 'Verbs'),
        segmented(POOLS, choice.pool, (v) => { choice.pool = v; save(); })),
      h('section', { class: 'card' }, h('h3', {}, 'Questions'),
        segmented(LENGTHS.map((n) => [n, String(n)]), choice.length, (v) => { choice.length = v; save(); })),
      h('div', { class: 'spacer' }),
      h('button', {
        class: 'btn',
        onclick: () => app.startSession(buildMezcla(data, choice), 'mezcla'),
      }, 'Empezar mezcla ▸'));
  }

  render();
  return root;
}
