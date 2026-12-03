import { API } from '../config.js';
import { t, getLang } from '../i18n.js';

const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
  );

const keyFallback = (k) => `${k}_fr`;
const L = (obj, key) => obj?.[`${key}_${getLang()}`] ?? obj?.[keyFallback(key)] ?? '';

export function suggestSize(footCm) {
  if (footCm < 23) return '35-38';
  if (footCm < 26) return '39-42';
  return '43-46';
}

export function suggestFrame(heightCm) {
  if (heightCm < 165) return 'S';
  if (heightCm < 178) return 'M';
  if (heightCm < 190) return 'L';
  return 'XL';
}

function renderSocks(p) {
  const d = p.data;
  return `<article class="product product--simple">
    <h2>${esc(L(p, 'name'))}</h2>
    <p class="tagline">${esc(L(d, 'tagline'))}</p>
    <h3>${esc(t('product.pack'))}</h3>
    <div class="packs" role="radiogroup">
      ${d.packs
        .map(
          (k, i) => `<label class="pack"><input type="radio" name="pack" ${i === 0 ? 'checked' : ''}>
        <span>${esc(k.label)} : ${esc(k.price)} €</span></label>`
        )
        .join('')}
    </div>
    <h3>${esc(t('product.resistance'))}</h3>
    <meter min="0" max="10" value="${esc(d.resistance)}">${esc(d.resistance)}/10</meter>
    <h3>${esc(t('product.sizeGuide'))}</h3>
    <label>Pied (cm) <input id="foot" type="number" min="18" max="32" step="0.5"></label>
    <output id="size-out"></output>
    <button class="cta">${esc(t('product.addToCart'))}</button>
  </article>`;
}

function renderBike(p) {
  const d = p.data;
  return `<article class="product product--tech">
    <header><h2>${esc(L(p, 'name'))}</h2><p class="price">${esc(d.price)} €</p></header>
    <div class="tech-grid">
      <section><h3>${esc(t('product.geometry'))}</h3>
        <table><tbody>${Object.entries(d.geometry)
          .map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`)
          .join('')}</tbody></table>
      </section>
      <section><h3>${esc(t('product.components'))}</h3>
        <ul>${d.components.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      </section>
      <section><h3>${esc(t('product.sizeGuide'))}</h3>
        <label>Taille (cm) <input id="height" type="number" min="140" max="210"></label>
        <output id="size-out"></output>
      </section>
      <section><h3>${esc(t('product.workshop'))}</h3><p>${esc(d.workshop)}</p></section>
      <section><h3>${esc(t('product.repair'))}</h3><p>${esc(L(d, 'repair'))}</p></section>
      <section><h3>${esc(t('product.accessories'))}</h3>
        <ul>${d.accessories.map((a) => `<li>${esc(a)}</li>`).join('')}</ul></section>
    </div>
    <button class="cta">${esc(t('product.addToCart'))}</button>
  </article>`;
}

export const TEMPLATES = { socks: renderSocks, bike: renderBike };

export function renderProduct(p) {
  const fn = TEMPLATES[p?.type];
  if (!fn) throw new Error('Type de produit inconnu : ' + p?.type);
  return fn(p);
}

export async function mountProduct(id, root) {
  const res = await fetch(API.product(id));
  const data = await res.json();
  const p = Array.isArray(data) ? data.find((x) => x.id === id) : data;
  root.innerHTML = renderProduct(p);
  root.dataset.type = p.type;
  root.querySelector('#foot')?.addEventListener('input', (e) => {
    root.querySelector('#size-out').textContent = suggestSize(+e.target.value);
  });
  root.querySelector('#height')?.addEventListener('input', (e) => {
    root.querySelector('#size-out').textContent = suggestFrame(+e.target.value);
  });
}
