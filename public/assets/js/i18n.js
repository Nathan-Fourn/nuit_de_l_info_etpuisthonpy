let dict = {};
let lang = 'fr';
const listeners = new Set();

export async function loadLang(l) {
  const res = await fetch(`/assets/i18n/${l}.json`);
  dict = await res.json();
  lang = l;
  document.documentElement.lang = l;
  applyDom();
  listeners.forEach((fn) => fn(l));
}

export function t(key, params = {}) {
  let s = dict[key] ?? key;
  for (const [k, v] of Object.entries(params)) {
    s = s.replaceAll(`{${k}}`, String(v));
  }
  return s;
}

export const getLang = () => lang;
export const onLangChange = (fn) => listeners.add(fn);

export function setDict(d, l = 'fr') {
  dict = d;
  lang = l;
}

export function applyDom(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (key && Object.hasOwn(dict, key)) {
      el.textContent = t(key);
    }
  });
}
