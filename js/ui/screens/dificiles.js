import { h, pct } from '../dom.js';
import { hardGroups, buildHardPractice } from '../../core/hard.js';
import { toggleFlag } from '../../core/store.js';
import { tenseName } from '../format.js';

export function dificilesScreen(app) {
  const { data, state } = app;
  const root = h('div', {});
  // Flags don't change the answer history, so this is computed once per visit.
  const hard = hardGroups(data, state, Date.now());

  function flag(kind, key) {
    toggleFlag(state, kind, key);
    app.save();
    render();
  }

  function render() {
    const flagButton = (kind, key) => h('button', {
      class: 'flag', style: 'float:none', 'aria-pressed': state.flags[kind].includes(key),
      title: state.flags[kind].includes(key) ? 'Remove flag' : 'Flag as hard', onclick: () => flag(kind, key),
    }, '🚩');

    // Hard groups plus flagged items without enough mistakes to be "hard".
    const merged = (kind, groups) => [
      ...groups,
      ...state.flags[kind].filter((k) => !groups.some((g) => g.key === k)).map((key) => ({ key })),
    ];
    const pairLabel = (key) => { const [v, t] = key.split('|'); return `${v} · ${tenseName(data, t)}`; };
    const section = (title, kind, rows, label, flaggable) => h('section', { class: 'card' },
      h('h3', {}, title),
      rows.length
        ? rows.slice(0, 8).map((g) => h('div', { class: 'list-row' },
          h('span', { class: 'grow' }, label(g.key)),
          flaggable ? flagButton(kind, g.key) : null,
          g.accuracy === undefined ? h('span', { class: 'small' }, 'flagged') : h('span', { class: 'pct' }, pct(g.accuracy))))
        : h('p', { class: 'small' }, 'Nothing here yet.'));

    const verbs = merged('verbs', hard.verbs);
    const tenses = merged('tenses', hard.tenses);
    const start = (kind) => app.startSession(buildHardPractice(data, state, kind, Date.now()), 'hard');
    const empty = !hard.pairs.length && !verbs.length && !tenses.length;

    root.replaceChildren(h('div', {},
      h('h1', { style: 'margin-bottom:2px' }, 'Difíciles'),
      h('p', { class: 'small' }, 'Your trickiest forms from the last 30 days, plus anything you flagged 🚩.'),
      h('div', { class: 'spacer' }),
      empty ? h('div', { class: 'card empty' }, h('span', { class: 'emoji' }, '🌱'), 'Nothing hard yet — keep practicing!') : null,
      section('Worst pairs', 'pairs', hard.pairs, pairLabel, false),
      section('Hard verbs', 'verbs', verbs, (k) => k, true),
      section('Hard tenses', 'tenses', tenses, (k) => tenseName(data, k), true),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn', disabled: !hard.pairs.length, onclick: () => start('pairs') }, 'Pairs'),
        h('button', { class: 'btn gold', disabled: !verbs.length, onclick: () => start('verbs') }, 'Verbs'),
        h('button', { class: 'btn gold', disabled: !tenses.length, onclick: () => start('tenses') }, 'Tenses')),
      h('section', { class: 'card', style: 'margin-top:14px' },
        h('h3', {}, 'Flag a tense'),
        h('div', { class: 'chips' }, Object.entries(data.tenses).map(([id, t]) =>
          h('button', { class: 'toggle', 'aria-pressed': state.flags.tenses.includes(id), onclick: () => flag('tenses', id) }, t.name))))));
  }

  render();
  return root;
}
