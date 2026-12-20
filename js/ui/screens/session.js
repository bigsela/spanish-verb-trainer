import { h, bar } from '../dom.js';
import { dayNumber } from '../../core/days.js';
import { parseCardId } from '../../core/srs.js';
import { verbOf, mix } from '../../core/data.js';
import { createSession, current, submit, advance, finishSession } from '../../core/session.js';
import { toggleFlag } from '../../core/store.js';
import { personLabel } from '../format.js';
import { cheer, oops, comboText, confetti, floatUp, flop, banner, play } from '../fx.js';

const MODE_CHIP = { learn: ['new', 'new'], review: ['review', 'review'] };

// Phones: when the keyboard opens, the browser scrolls the answer box to the middle of the screen
// and the question goes off the top. While typing, keep the page at the top instead:
// the question and the answer box fit above the keyboard (Enter checks the answer).
function keepQuestionInView() {
  if (document.activeElement?.matches('.answer')) window.scrollTo(0, 0);
}
window.visualViewport?.addEventListener('resize', keepQuestionInView);

// params: { items, kind: 'hoy'|'bonus'|'mezcla'|'drill'|'hard', back?: tab to return to }
export function sessionScreen(app, { items, kind, back = 'hoy' }) {
  const { data, state } = app;
  const session = createSession(mix(items), kind, dayNumber());
  const root = h('div', {});

  function flagVerb(verb, button) {
    button.setAttribute('aria-pressed', toggleFlag(state, 'verbs', verb));
    app.save();
  }

  function formsTable(verb, tense, highlight) {
    return h('table', { class: 'forms' }, verb.forms[tense].map((form, i) =>
      h('tr', { class: i === highlight ? 'hl' : null }, h('td', {}, personLabel(data, tense, i)), h('td', {}, form))));
  }

  function render() {
    const item = current(session);
    if (!item) {
      const sum = finishSession(state, data, session, dayNumber());
      app.save();
      app.go('summary', { session, sum, back });
      return;
    }
    const { verb: inf, tense, i } = parseCardId(item.id);
    const verb = verbOf(data, inf);
    const meta = data.tenses[tense];
    const [chipClass, chipText] = MODE_CHIP[item.mode] ?? [];

    const input = h('input', {
      class: 'answer', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false',
      enterkeyhint: 'done', 'aria-label': `${inf}, ${personLabel(data, tense, i)}, ${meta.name}`, autofocus: true,
      // iOS scrolls after focus, once the keyboard is up: undo it then too.
      onfocus: () => { keepQuestionInView(); setTimeout(keepQuestionInView, 300); },
    });
    const action = h('button', { class: 'btn', type: 'submit' }, 'Comprobar');
    const result = h('div', {});
    const card = h('div', { class: 'card' },
      h('button', {
        type: 'button', class: 'flag', 'aria-pressed': state.flags.verbs.includes(inf),
        title: 'Flag this verb as hard', onclick: (e) => flagVerb(inf, e.currentTarget),
      }, '🚩 hard'),
      h('span', { class: 'chip tense' }, meta.name),
      chipText ? h('span', { class: `chip ${chipClass}` }, chipText) : null,
      h('div', { class: 'verb' }, inf),
      h('div', { class: 'gloss' }, `${verb.english} (${inf})`),
      h('div', { class: 'meaning' }, `“${verb.meanings[tense][i]}”`),
      h('div', { class: 'prompt' }, `${personLabel(data, tense, i)} `, h('span', { class: 'blank' }, '________')),
      h('div', { class: 'when' }, meta.when, ' · ', h('i', {}, meta.signals.join(', '))));

    let answered = false;
    const form = h('form', {
      onsubmit: (e) => {
        e.preventDefault();
        if (answered) { advance(session); render(); return; }
        if (!input.value.trim()) { input.focus(); return; }
        answered = true;
        const r = submit(session, data, state, input.value, dayNumber(), Date.now());
        app.save();
        input.readOnly = true;
        action.textContent = 'Seguir ▸';
        action.className = r.correct ? 'btn green' : 'btn';
        // The whole phrase, Spanish first: "yo quedo" / "I stay".
        const phrase = h('div', { class: 'phrase' },
          h('div', { class: 'es' }, `${personLabel(data, tense, i)} ${r.expected}`),
          h('div', { class: 'en' }, verb.meanings[tense][i]));
        result.replaceChildren(r.correct
          ? h('div', { class: 'feedback ok pop' }, `✓ ${cheer()} ${r.expected}`, h('span', { style: 'float:right' }, `+${r.points}`), phrase)
          : h('div', { class: 'feedback bad pop' },
            h('div', { class: 'oops' }, oops()),
            h('div', {}, 'You wrote ', h('s', {}, input.value.trim()), ' · Answer: ', h('b', {}, r.expected)),
            phrase,
            verb.notes?.[tense] ? h('div', { class: 'note' }, `💡 ${verb.notes[tense]}`) : null,
            formsTable(verb, tense, i),
            r.requeued ? h('div', { class: 'small', style: 'margin-top:6px' }, 'This one comes back in a few cards.') : null));
        celebrate(r, card);
        action.focus();
      },
    }, card, input, result, h('div', { class: 'spacer' }), action);

    const total = session.items.length;
    root.replaceChildren(
      h('div', { class: 'session-top' },
        h('button', { class: 'icon-btn', 'aria-label': 'Stop', onclick: stop }, '✕'),
        bar(session.pos / total),
        h('span', { class: 'small' }, `${session.pos + 1} / ${total}`),
        h('span', { class: 'pill' }, `🔥 ${session.streak}`),
        h('button', {
          type: 'button', class: 'icon-btn', 'aria-label': 'Sound', 'aria-pressed': state.settings.sound,
          onclick: (e) => toggleSound(e.currentTarget),
        }, state.settings.sound ? '🔊' : '🔇')),
      form,
      h('p', { class: 'small center', style: 'margin-top:12px' }, 'Enter to check · accents optional'));
    input.focus({ preventScroll: true });
  }

  function celebrate(r, card) {
    if (!r.correct) {
      card.classList.add('wobble');
      flop(card);
      play(state, 'wrong');
      return;
    }
    card.classList.add('bounce');
    confetti(card);
    floatUp(card, `+${r.points}`);
    const combo = comboText(session.streak);
    if (combo) banner(combo);
    play(state, combo ? 'combo' : 'correct');
  }

  function toggleSound(button) {
    state.settings.sound = !state.settings.sound;
    app.save();
    button.setAttribute('aria-pressed', state.settings.sound);
    button.textContent = state.settings.sound ? '🔊' : '🔇';
    play(state, 'correct');
  }

  // Leaving early keeps the points earned so far (answers are already saved).
  function stop() {
    state.totals.points += session.points;
    app.save();
    app.go(back);
  }

  render();
  return root;
}
