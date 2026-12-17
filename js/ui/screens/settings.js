import { h, pct, toast } from '../dom.js';
import { exportState, importState, pruneCards, backupFilename } from '../../core/store.js';
import { displayStreak } from '../../core/streak.js';
import { plural } from '../format.js';
import { KNOWN_BOX } from '../../core/srs.js';
import { dayNumber } from '../../core/days.js';

function download(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = h('a', { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function settingsScreen(app) {
  const { state } = app;
  const name = h('input', { class: 'text', id: 'name', maxlength: 20, value: state.profile.name, placeholder: 'Your name' });
  const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true });
  const mastered = Object.values(state.cards).filter((c) => c.box > KNOWN_BOX).length;

  file.addEventListener('change', async () => {
    const f = file.files[0];
    if (!f) return;
    try {
      const incoming = pruneCards(importState(await f.text()), app.data);
      const summary = `${incoming.streak.count}-day streak, ${Object.keys(incoming.cards).length} forms practiced`;
      if (!window.confirm(`Replace your current progress with this backup (${summary})?`)) return;
      app.state = incoming;
      app.save();
      toast('Progress restored ✓');
      app.go('hoy');
    } catch (e) {
      toast(e.message);
    } finally {
      file.value = '';
    }
  });

  const stat = (label, value) => h('div', { class: 'list-row' }, h('span', { class: 'grow' }, label), h('b', {}, value));

  return h('div', { class: 'stack' },
    h('div', { class: 'row' }, h('h1', { style: 'margin:0' }, 'Ajustes'), h('button', { class: 'icon-btn', 'aria-label': 'Close', onclick: () => app.go('hoy') }, '✕')),
    h('form', {
      class: 'card stack',
      onsubmit: (e) => { e.preventDefault(); state.profile.name = name.value.trim(); app.save(); toast('Saved ✓'); },
    }, h('label', { class: 'field', for: 'name' }, 'Name'), name, h('button', { class: 'btn small plain', type: 'submit' }, 'Save name')),
    h('section', { class: 'card' }, h('h3', {}, 'Personal records'),
      stat('Longest streak', plural(state.records.longestStreak, 'day', 'days')),
      stat('Current streak', plural(displayStreak(state.streak, dayNumber()), 'day', 'days')),
      stat('Best session accuracy', pct(state.records.bestAccuracy)),
      stat('Forms mastered', mastered),
      stat('Total points', state.totals.points)),
    h('section', { class: 'card stack' },
      h('h3', {}, 'Backup'),
      h('p', { class: 'small' }, 'Your progress lives only in this browser. Export it now and then so clearing the browser never costs you your streak.'),
      h('button', { class: 'btn small gold', onclick: () => download(backupFilename(), exportState(state)) }, 'Export progress'),
      h('button', { class: 'btn small plain', onclick: () => file.click() }, 'Import progress'),
      file),
    h('p', { class: 'small center' }, `Day ${dayNumber()} · data stays on this device`));
}
