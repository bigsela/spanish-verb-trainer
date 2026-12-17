// Tiny DOM builder. Strings always become text nodes, so user text can never inject HTML.
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props ?? {})) {
    const aria = key.startsWith('aria-');
    if (value === undefined || value === null || (value === false && !aria)) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2).toLowerCase(), value);
    else if (key === 'class') el.className = value;
    else if (key === 'style') el.setAttribute('style', value);
    // aria-* attributes need literal "true"/"false"; other boolean attributes are just present.
    else el.setAttribute(key, value === true && !aria ? '' : value);
  }
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return el;
}

export const bar = (fraction, cls = '') =>
  h('div', { class: `bar ${cls}`.trim() }, h('i', { style: `width:${Math.round(Math.max(0, Math.min(1, fraction)) * 100)}%` }));

export const pct = (fraction) => `${Math.round(fraction * 100)}%`;

export function toast(message) {
  document.querySelector('.toast')?.remove();
  const el = h('div', { class: 'toast', role: 'status' }, message);
  document.body.append(el);
  setTimeout(() => el.remove(), 2600);
}
