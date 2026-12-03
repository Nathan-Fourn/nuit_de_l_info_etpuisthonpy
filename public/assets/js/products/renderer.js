import { API } from '../config.js';
import { t, getLang } from '../i18n.js';

const esc = (s) =>
  String(s ?? '').replace(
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

export function getAdaptedPitch(data, profile = 'intermediate') {
  const lang = getLang();
  if (profile === 'beginner' && (data.beginner_fr || data.beginner_en)) {
    return L(data, 'beginner');
  }
  if (profile === 'expert' && (data.expert_fr || data.expert_en)) {
    return L(data, 'expert');
  }
  return L(data, 'tagline');
}

export function filterReviews(reviews, tag = 'all') {
  if (!Array.isArray(reviews)) return [];
  if (tag === 'all') return reviews;
  return reviews.filter((r) => r.tag === tag);
}

function renderAdaptiveControls(p, opts) {
  const lang = getLang();
  const isEn = lang === 'en';
  const profile = opts.profile ?? 'intermediate';
  const cleanMode = Boolean(opts.cleanMode);
  const reviewTag = opts.reviewTag ?? 'all';

  return `
    <div class="chameleon-toolbar" role="region" aria-label="${isEn ? 'Smart customization' : 'Personnalisation intelligente'}">
      <div class="chameleon-group">
        <span class="chameleon-label">${isEn ? 'Athlete level:' : 'Profil sportif :'}</span>
        <button type="button" class="chip ${profile === 'beginner' ? 'is-active' : ''}" data-profile="beginner">🌱 ${isEn ? 'Beginner' : 'Débutant'}</button>
        <button type="button" class="chip ${profile === 'intermediate' ? 'is-active' : ''}" data-profile="intermediate">⚡ ${isEn ? 'Regular' : 'Régulier'}</button>
        <button type="button" class="chip ${profile === 'expert' ? 'is-active' : ''}" data-profile="expert">🔬 ${isEn ? 'Expert' : 'Expert'}</button>
      </div>
      <div class="chameleon-group">
        <button type="button" class="chip ${cleanMode ? 'is-active' : ''}" id="btn-clean-mode" aria-pressed="${cleanMode}">
          📖 ${isEn ? 'Clean reading' : 'Lecture épurée'}
        </button>
        <button type="button" class="chip" id="btn-speak-product">
          🔊 ${isEn ? 'Listen' : 'Écouter'}
        </button>
      </div>
    </div>
    <p class="adaptive-pitch">${esc(getAdaptedPitch(p.data, profile))}</p>
    ${renderReviewsSection(p.data, reviewTag, cleanMode)}
  `;
}

function renderReviewsSection(data, reviewTag, cleanMode) {
  if (cleanMode || !Array.isArray(data.reviews) || data.reviews.length === 0) {
    return '';
  }
  const isEn = getLang() === 'en';
  const filtered = filterReviews(data.reviews, reviewTag);
  const score = data.rating ? `⭐ ${data.rating.score}/5 (${data.rating.count})` : '';
  return `
    <section class="smart-reviews">
      <div class="smart-reviews-head">
        <strong>${isEn ? 'Smart customer reviews' : 'Tri intelligent des avis'} ${esc(score)}</strong>
        <div class="chameleon-group">
          <button type="button" class="chip ${reviewTag === 'all' ? 'is-active' : ''}" data-review-tag="all">${isEn ? 'All' : 'Tous'}</button>
          <button type="button" class="chip ${reviewTag === 'terrain' ? 'is-active' : ''}" data-review-tag="terrain">${isEn ? 'Field use' : 'Terrain'}</button>
          <button type="button" class="chip ${reviewTag === 'durability' ? 'is-active' : ''}" data-review-tag="durability">${isEn ? 'Durability' : 'Durabilité'}</button>
          <button type="button" class="chip ${reviewTag === 'value' ? 'is-active' : ''}" data-review-tag="value">${isEn ? 'Value' : 'Qualité/Prix'}</button>
        </div>
      </div>
      <ul class="reviews-list">
        ${filtered.map((r) => `<li><strong>${esc(r.author)}</strong> (${esc(r.rating)}/5) — ${esc(isEn ? r.en : r.fr)}</li>`).join('')}
      </ul>
    </section>
  `;
}

function renderSocks(p, opts = {}) {
  const d = p.data;
  const isEn = getLang() === 'en';
  const cleanClass = opts.cleanMode ? 'product--clean' : '';
  const benefits = isEn ? d.benefits_en : d.benefits_fr;

  return `<article class="product product--simple ${cleanClass}">
    <header>
      <span class="product-badge">${esc(d.brand || 'Decathlon')} · ${isEn ? 'Everyday Gear' : 'Essentiel Quotidien'}</span>
      <h2>${esc(L(p, 'name'))}</h2>
      <p class="tagline">${esc(L(d, 'tagline'))}</p>
    </header>
    ${opts.interactive ? renderAdaptiveControls(p, opts) : ''}
    <h3>${esc(t('product.pack'))}</h3>
    <div class="packs" role="radiogroup">
      ${(d.packs || [])
        .map(
          (k, i) => `<label class="pack"><input type="radio" name="pack" ${i === 0 ? 'checked' : ''}>
        <span>${esc(isEn && k.label_en ? k.label_en : k.label)} : ${esc(k.price)} €</span></label>`
        )
        .join('')}
    </div>
    <h3>${esc(t('product.resistance'))} (${esc(d.resistance)}/10)</h3>
    <meter min="0" max="10" value="${esc(d.resistance)}">${esc(d.resistance)}/10</meter>
    ${!opts.cleanMode && Array.isArray(benefits) ? `<ul class="benefits-list">${benefits.map((b) => `<li>✓ ${esc(b)}</li>`).join('')}</ul>` : ''}
    <h3>${esc(t('product.sizeGuide'))}</h3>
    <label>${isEn ? 'Foot (cm)' : 'Pied (cm)'} <input id="foot" type="number" min="18" max="32" step="0.5" placeholder="24"></label>
    <output id="size-out"></output>
    ${d.climate_kg_co2e ? `<p class="eco-pill">♻️ ${isEn ? 'Carbon footprint' : 'Empreinte carbone'} : ${esc(d.climate_kg_co2e)} kg CO₂e</p>` : ''}
    <button class="cta" type="button">${esc(t('product.addToCart'))}</button>
  </article>`;
}

function renderBike(p, opts = {}) {
  const d = p.data;
  const isEn = getLang() === 'en';
  const cleanClass = opts.cleanMode ? 'product--clean' : '';

  return `<article class="product product--tech ${cleanClass}">
    <header class="tech-header">
      <div>
        <span class="product-badge">${esc(d.brand || 'Van Rysel')} · ${isEn ? 'Technical Cockpit' : 'Cockpit Technique'}</span>
        <h2>${esc(L(p, 'name'))}</h2>
      </div>
      <p class="price">${esc(d.price)} €</p>
    </header>
    ${opts.interactive ? renderAdaptiveControls(p, opts) : ''}
    <div class="tech-grid">
      <section><h3>${esc(t('product.geometry'))}</h3>
        <table><tbody>${Object.entries(d.geometry || {})
          .map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`)
          .join('')}</tbody></table>
      </section>
      <section><h3>${esc(t('product.components'))}</h3>
        <ul>${(d.components || []).map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      </section>
      <section><h3>${esc(t('product.sizeGuide'))}</h3>
        <label>${isEn ? 'Height (cm)' : 'Taille (cm)'} <input id="height" type="number" min="140" max="210" placeholder="175"></label>
        <output id="size-out"></output>
      </section>
      <section><h3>${esc(t('product.workshop'))}</h3><p>${esc(d.workshop)}</p></section>
      <section><h3>♻️ ${esc(t('product.repair'))}</h3><p>${esc(L(d, 'repair'))}</p></section>
      ${
        !opts.cleanMode
          ? `<section><h3>${esc(t('product.accessories'))}</h3>
        <ul>${(d.accessories || []).map((a) => `<li>+ ${esc(a)}</li>`).join('')}</ul></section>`
          : ''
      }
    </div>
    <button class="cta" type="button">${esc(t('product.addToCart'))}</button>
  </article>`;
}

export const TEMPLATES = { socks: renderSocks, bike: renderBike };

export function renderProduct(p, opts = {}) {
  const fn = TEMPLATES[p?.type];
  if (!fn) throw new Error('Type de produit inconnu : ' + p?.type);
  return fn(p, opts);
}

export function speakProduct(p, profile = 'intermediate') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !p) {
    return;
  }
  window.speechSynthesis.cancel();
  const text = `${L(p, 'name')}. ${getAdaptedPitch(p.data, profile)}`;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = getLang() === 'en' ? 'en-US' : 'fr-FR';
  window.speechSynthesis.speak(utterance);
}

async function fetchProductWithFallback(id) {
  try {
    const apiRes = await fetch(`api/products.php?id=${encodeURIComponent(id)}`);
    if (apiRes.ok) {
      return await apiRes.json();
    }
  } catch {
    // Repli propre sur le mock si PHP/MariaDB n'est pas configuré en local
  }
  const mockRes = await fetch(API.product(id));
  return mockRes.json();
}

export async function mountProduct(id, root, state = { profile: 'intermediate', cleanMode: false, reviewTag: 'all' }) {
  const data = await fetchProductWithFallback(id);
  const p = Array.isArray(data) ? data.find((x) => x.id === id || x.slug === id) ?? data[0] : data;

  const draw = () => {
    root.innerHTML = renderProduct(p, { ...state, interactive: true });
    root.dataset.type = p.type;
    root.querySelector('#foot')?.addEventListener('input', (e) => {
      root.querySelector('#size-out').textContent = suggestSize(+e.target.value);
    });
    root.querySelector('#height')?.addEventListener('input', (e) => {
      root.querySelector('#size-out').textContent = suggestFrame(+e.target.value);
    });
    root.querySelectorAll('[data-profile]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.profile = btn.dataset.profile;
        draw();
      });
    });
    root.querySelectorAll('[data-review-tag]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reviewTag = btn.dataset.reviewTag;
        draw();
      });
    });
    root.querySelector('#btn-clean-mode')?.addEventListener('click', () => {
      state.cleanMode = !state.cleanMode;
      draw();
    });
    root.querySelector('#btn-speak-product')?.addEventListener('click', () => {
      speakProduct(p, state.profile);
    });
  };

  draw();
}
