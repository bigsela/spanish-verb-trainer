import { h } from '../dom.js';

export function welcomeScreen(app) {
  const input = h('input', { class: 'text', id: 'name', maxlength: 20, placeholder: 'Your name (optional)', autocomplete: 'given-name', autofocus: true });
  const go = (e) => {
    e.preventDefault();
    app.state.profile = { ...app.state.profile, name: input.value.trim(), welcomed: true };
    app.save();
    app.go('hoy');
  };
  return h('form', { class: 'stack', onsubmit: go },
    h('div', { class: 'hero' }, h('div', { class: 'emoji' }, '🌮'), h('h1', {}, '¡Bienvenido!')),
    h('div', { class: 'card stack' },
      h('p', {}, 'Ten minutes a day to master Spanish verbs. We remember what you miss and bring it back right before you forget it.'),
      h('div', {}, h('label', { class: 'field', for: 'name' }, 'What should we call you?'), input)),
    h('button', { class: 'btn', type: 'submit' }, 'Vamos ▸'));
}
