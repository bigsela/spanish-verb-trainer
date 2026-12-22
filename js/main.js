import { loadState, saveState, pruneCards } from './core/store.js';
import { h, toast } from './ui/dom.js';
import { welcomeScreen } from './ui/screens/welcome.js';
import { hoyScreen } from './ui/screens/hoy.js';
import { sessionScreen } from './ui/screens/session.js';
import { summaryScreen } from './ui/screens/summary.js';
import { caminoScreen } from './ui/screens/camino.js';
import { mezclaScreen } from './ui/screens/mezcla.js';
import { dificilesScreen } from './ui/screens/dificiles.js';
import { settingsScreen } from './ui/screens/settings.js';

const SCREENS = {
  welcome: welcomeScreen, hoy: hoyScreen, session: sessionScreen, summary: summaryScreen,
  camino: caminoScreen, mezcla: mezclaScreen, dificiles: dificilesScreen, settings: settingsScreen,
};
const TABS = [['hoy', '🏠', 'Hoy'], ['camino', '🥊', 'Torneo'], ['mezcla', '🔀', 'Mezcla'], ['dificiles', '🎯', 'Difíciles']];

const root = document.getElementById('app');
const tabbar = document.getElementById('tabbar');

async function start() {
  let data;
  try {
    const res = await fetch('data/verbs.json');
    if (!res.ok) throw new Error(res.statusText);
    data = await res.json();
  } catch (e) {
    root.replaceChildren(h('p', { class: 'empty' }, 'Could not load the verbs. If you opened the file directly, run it from a local server (see README).'));
    console.error(e);
    return;
  }

  const app = {
    data,
    state: pruneCards(loadState(), data),
    tab: 'hoy',
    save() {
      if (!saveState(app.state) && !app.warnedSave) {
        app.warnedSave = true;
        toast('This browser is not saving progress (storage blocked or full).');
      }
    },
    go(name, params = {}) {
      const showTabs = TABS.some(([id]) => id === name);
      if (showTabs) app.tab = name;
      tabbar.hidden = !showTabs;
      root.classList.toggle('no-tabs', !showTabs);
      document.body.classList.toggle('in-session', name === 'session');
      tabbar.replaceChildren(...TABS.map(([id, icon, label]) =>
        h('button', { 'aria-current': id === name ? 'page' : null, onclick: () => app.go(id) }, h('span', {}, icon), label)));
      root.replaceChildren(SCREENS[name](app, params));
      window.scrollTo(0, 0);
      root.querySelector('[autofocus]')?.focus();
    },
    // kind: 'hoy'|'bonus'|'mezcla'|'drill'|'hard'; back: the tab to return to; extra: more session params ({ unit }).
    startSession(items, kind, back = app.tab, extra = {}) {
      if (items.length) app.go('session', { items, kind, back, ...extra });
    },
  };
  app.go(app.state.profile.welcomed ? 'hoy' : 'welcome');
}

start();
