// Traductions FR / EN : un seul système pour tout le site.
// Les textes de l'interface sont dans assets/i18n/fr.json et en.json.
// Les contenus (salles, œuvres, produits) ont leurs champs *_fr / *_en dans les JSON de données.

let dict = {};
let lang = 'fr';
const listeners = new Set();

export const normalizeLang = (l) => (l === 'en' ? 'en' : 'fr');
export const getLang = () => lang;

/** Abonne une fonction aux changements de langue. */
export const onLangChange = (fn) => listeners.add(fn);

/** Charge une langue, traduit la page puis prévient les abonnés. */
export async function loadLang(next) {
  const l = normalizeLang(next);
  const res = await fetch(`assets/i18n/${l}.json`);
  dict = await res.json();
  lang = l;
  document.documentElement.lang = l;
  applyDom();
  listeners.forEach((fn) => fn(l));
}

/** Texte traduit d'une clé, avec remplacement des {paramètres}. */
export function t(key, params = {}) {
  let s = dict[key] ?? key;
  for (const [k, v] of Object.entries(params)) {
    s = s.replaceAll(`{${k}}`, String(v));
  }
  return s;
}

/** Champ localisé d'un objet de données : localized(room, 'name') → room.name_fr ou room.name_en. */
export function localized(record, field) {
  if (!record || typeof record !== 'object') return '';
  const value = record[`${field}_${lang}`] || record[`${field}_fr`] || record[field];
  return typeof value === 'string' ? value : '';
}

/** Pour les tests : impose un dictionnaire sans passer par le réseau. */
export function setDict(d, l = 'fr') {
  dict = d;
  lang = l;
}

/** Traduit les éléments marqués data-i18n (texte) et data-i18n-aria (aria-label). */
export function applyDom(root = document) {
  if (root === document && dict.pageTitle) {
    document.title = dict.pageTitle;
  }
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (Object.hasOwn(dict, key)) el.textContent = t(key);
  });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const key = el.dataset.i18nAria;
    if (Object.hasOwn(dict, key)) el.setAttribute('aria-label', t(key));
  });
}
