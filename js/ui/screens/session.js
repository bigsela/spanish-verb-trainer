import { h, bar } from '../dom.js';
import { dayNumber } from '../../core/days.js';
import { parseCardId } from '../../core/srs.js';
import { verbOf, mix } from '../../core/data.js';
import { createSession, current, submit, advance, finishSession } from '../../core/session.js';
import { toggleFlag } from '../../core/store.js';
import { personLabel } from '../format.js';
import { cheer, oops, floatUp, flop, play } from '../fx.js';
import { createFight, hit, miss, recordFight, torneoStatus } from '../../core/torneo.js';
import { createArena } from '../arena.js';

const MODE_CHIP = { learn: ['new', 'new'], review: ['review', 'review'] };
const AUTO_NEXT_MS = 2500;

// Phones: the session is an app-like shell sized to the visible part of the screen (above the keyboard):
// top bar, the fight, the question (the only part that scrolls), then the answer box and button pinned at the bottom.
// One answer box stays focused the whole session, so the keyboard never closes between cards.
function fitToViewport(shell) {
  const vv = window.visualViewport;
  const height = vv ? vv.height : window.innerHeight;
  shell.style.setProperty('--vvh', `${height}px`);
  shell.style.top = `${vv ? vv.offsetTop : 0}px`;
  shell.classList.toggle('tight', height < 560);
}

// Taps on these buttons must not take the focus from the answer box (that would close the phone keyboard).
const keepFocus = (e) => e.preventDefault();

// params: { items, kind: 'hoy'|'bonus'|'mezcla'|'drill'|'hard', back?: tab to return to, unit?: index of the unit drilled }
export function sessionScreen(app, { items, kind, back = 'hoy', unit }) {
  const { data, state } = app;
  const session = createSession(mix(items), kind, dayNumber());
  // A round against the current tournament rival (or the drilled unit's rival).
  const torneo = torneoStatus(data, state);
  const rivalIndex = unit ?? torneo.current;
  const fight = createFight(rivalIndex, items.length);
  const arena = createArena({ rivalIndex, fight, belt: torneo.belt.color });
  let finished = false;
  let answered = false;
  let timer = null;

  const top = h('div', { class: 'session-top' });
  const scroller = h('div', { class: 'session-main', onpointerdown: keepFocus });
  const input = h('input', {
    class: 'answer', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false',
    enterkeyhint: 'done', autofocus: true,
    // After answering, the box keeps the focus (and the keyboard) but takes no typing.
    onbeforeinput: (e) => { if (answered) e.preventDefault(); },
  });
  const action = h('button', { class: 'btn', type: 'submit', onpointerdown: keepFocus }, 'Comprobar');
  const form = h('form', { class: 'session-bottom', onsubmit: (e) => { e.preventDefault(); next(); } }, input, action);
  const shell = h('div', { class: 'session' }, top, arena.el, scroller, form);

  const vv = window.visualViewport;
  function fit() {
    if (shell.isConnected) return fitToViewport(shell);
    vv?.removeEventListener('resize', fit);
    vv?.removeEventListener('scroll', fit);
  }
  vv?.addEventListener('resize', fit);
  vv?.addEventListener('scroll', fit);
  requestAnimationFrame(fit);
  arena.el.addEventListener('pointerdown', keepFocus);

  // Enter checks / continues even if the focus left the answer box (desktop).
  function onKey(e) {
    if (!shell.isConnected) { document.removeEventListener('keydown', onKey); return; }
    if (e.key === 'Enter' && !e.target.closest('input, button')) { e.preventDefault(); next(); }
  }
  document.addEventListener('keydown', onKey);

  function flagVerb(verb, button) {
    button.setAttribute('aria-pressed', toggleFlag(state, 'verbs', verb));
    app.save();
  }

  function formsTable(verb, tense, highlight) {
    return h('table', { class: 'forms' }, verb.forms[tense].map((form, i) =>
      h('tr', { class: i === highlight ? 'hl' : null }, h('td', {}, personLabel(data, tense, i)), h('td', {}, form))));
  }

  // Enter / the button: check the answer, or go on to the next card.
  function next() {
    if (finished) return;
    if (answered) { advance(session); render(); return; }
    if (!input.value.trim()) { input.focus(); return; }
    check();
  }

  let view; // the current card's parts
  function check() {
    const { verb, tense, i, card, blank } = view;
    answered = true;
    const r = submit(session, data, state, input.value, dayNumber(), Date.now());
    app.save();
    // The answer goes into the blank, so the full phrase is in view right away.
    blank.textContent = r.expected;
    blank.className = r.correct ? 'blank ok' : 'blank bad';
    action.textContent = 'Seguir ▸';
    action.className = r.correct ? 'btn green' : 'btn';
    const phrase = h('div', { class: 'phrase' },
      h('div', { class: 'es' }, `${personLabel(data, tense, i)} ${r.expected}`),
      h('div', { class: 'en' }, verb.meanings[tense][i]));
    const feedback = r.correct
      ? h('div', { class: 'feedback ok pop' }, `✓ ${cheer()} ${r.expected}`, h('span', { style: 'float:right' }, `+${r.points}`), phrase)
      : h('div', { class: 'feedback bad pop' },
        h('div', { class: 'oops' }, oops()),
        h('div', {}, 'You wrote ', h('s', {}, input.value.trim()), ' · Answer: ', h('b', {}, r.expected)),
        phrase,
        verb.notes?.[tense] ? h('div', { class: 'note' }, `💡 ${verb.notes[tense]}`) : null,
        formsTable(verb, tense, i),
        r.requeued ? h('div', { class: 'small', style: 'margin-top:6px' }, 'This one comes back in a few cards.') : null);
    scroller.append(feedback);
    feedback.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    celebrate(r, card);
    // Right answers move on by themselves; a miss waits, so there's time to read the correction.
    if (r.correct) {
      action.classList.add('timer');
      action.style.setProperty('--timer', `${AUTO_NEXT_MS}ms`);
      timer = setTimeout(next, AUTO_NEXT_MS);
    }
  }

  function render() {
    clearTimeout(timer);
    const item = current(session);
    if (!item) {
      finished = true;
      const sum = finishSession(state, data, session, dayNumber());
      recordFight(state, fight);
      app.save();
      action.disabled = true;
      // Let the last blow (maybe a K.O.) play out first.
      arena.settled().then(() => app.go('summary', { session, sum, back, fight }));
      return;
    }
    answered = false;
    const { verb: inf, tense, i } = parseCardId(item.id);
    const verb = verbOf(data, inf);
    const meta = data.tenses[tense];
    const [chipClass, chipText] = MODE_CHIP[item.mode] ?? [];
    const blank = h('span', { class: 'blank' }, '________');
    const card = h('div', { class: 'card' },
      h('button', {
        type: 'button', class: 'flag', 'aria-pressed': state.flags.verbs.includes(inf), onpointerdown: keepFocus,
        title: 'Flag this verb as hard', onclick: (e) => flagVerb(inf, e.currentTarget),
      }, '🚩 hard'),
      h('span', { class: 'chip tense' }, meta.name),
      chipText ? h('span', { class: `chip ${chipClass}` }, chipText) : null,
      h('div', { class: 'verb' }, inf),
      h('div', { class: 'gloss' }, `${verb.english} (${inf})`),
      h('div', { class: 'meaning' }, `“${verb.meanings[tense][i]}”`),
      h('div', { class: 'prompt' }, `${personLabel(data, tense, i)} `, blank),
      h('div', { class: 'when' }, meta.when, ' · ', h('i', {}, meta.signals.join(', '))));
    view = { verb, tense, i, card, blank };

    const total = session.items.length;
    top.replaceChildren(
      h('button', { class: 'icon-btn', 'aria-label': 'Stop', onpointerdown: keepFocus, onclick: stop }, '✕'),
      bar(session.pos / total),
      h('span', { class: 'small' }, `${session.pos + 1} / ${total}`),
      h('span', { class: 'pill' }, `🔥 ${session.streak}`),
      h('button', {
        type: 'button', class: 'icon-btn', 'aria-label': 'Sound', 'aria-pressed': state.settings.sound, onpointerdown: keepFocus,
        onclick: (e) => toggleSound(e.currentTarget),
      }, state.settings.sound ? '🔊' : '🔇'));
    scroller.replaceChildren(card);
    scroller.scrollTop = 0;
    input.value = '';
    input.setAttribute('aria-label', `${inf}, ${personLabel(data, tense, i)}, ${meta.name}`);
    input.placeholder = 'Tu respuesta…';
    action.textContent = 'Comprobar';
    action.className = 'btn';
    if (shell.isConnected) input.focus({ preventScroll: true });
  }

  function celebrate(r, card) {
    if (!r.correct) {
      arena.miss(miss(fight));
      card.classList.add('wobble');
      flop(card);
      play(state, 'wrong');
      return;
    }
    const blow = hit(fight);
    arena.hit(blow);
    card.classList.add('bounce');
    floatUp(card, `+${r.points}`);
    play(state, fight.combo >= 3 || blow.ko ? 'combo' : 'correct');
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
    if (finished) return; // already counted, the summary is on its way
    clearTimeout(timer);
    state.totals.points += session.points;
    recordFight(state, fight);
    app.save();
    app.go(back);
  }

  render();
  return shell;
}
