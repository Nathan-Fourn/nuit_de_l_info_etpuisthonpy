// @vitest-environment jsdom
// Page « Vitrine Caméléon » de bout en bout : les deux gabarits, les profils, l'accessibilité.
import { describe, it, expect, vi, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import products from '../../public/assets/data/products.json' with { type: 'json' };

const html = readFileSync('public/decathlon.html', 'utf8') // vitest tourne depuis la racine du dépôt;
const flush = () => new Promise((r) => setTimeout(r, 0));
const $ = (s) => document.querySelector(s);
const click = (s) => $(s).click();

describe('Vitrine Caméléon (jsdom)', () => {
  beforeAll(async () => {
    document.documentElement.innerHTML = html.replace(/^[\s\S]*?<html[^>]*>/, '').replace(/<\/html>\s*$/, '');
    document.body.dataset.template = 'quotidien';
    document.body.dataset.profile = 'regulier';
    window.history.replaceState({}, '', '/decathlon.html?produit=chaussettes&profil=regulier');
    window.matchMedia = () => ({ matches: false });
    const mem = new Map();
    vi.stubGlobal('localStorage', { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)) });
    globalThis.fetch = vi.fn(async () => ({ json: async () => products }));
    await import('../../public/assets/js/decathlon/page.js');
    await flush();
    await flush();
  });

  it('affiche les chaussettes en gabarit quotidien', () => {
    expect(document.body.dataset.template).toBe('quotidien');
    expect($('#pname').textContent).toBe('Chaussettes RS 100');
    // Le lot noir à 3 € est épuisé : la page part du premier lot disponible (blanc, 3,79 €).
    expect($('[data-model="1"]').getAttribute('aria-checked')).toBe('true');
    expect($('.price').textContent).toContain('1,26 €');
    expect($('.price').textContent).toContain('3,79 €');
    expect($('[data-cart]').textContent).toContain('3,79 €');
    expect($('[data-model="0"]').textContent).toContain('Épuisé');
  });

  it('garde un seul prix, cohérent avec la couleur et la taille', () => {
    const shoe = $('#shoe');
    shoe.value = '44';
    shoe.dispatchEvent(new Event('change'));
    expect($('.size-out').textContent).toContain('43/46');
    expect(document.activeElement).toBe($('#shoe')); // le focus reste au même endroit
    // Blanc en 43/46 : épuisé, on ne peut pas l'ajouter au panier.
    expect($('[data-cart]')).toBeNull();
    expect($('.btn-main[disabled]').textContent).toContain('dans cette taille');
    click('[data-model="2"]');
    expect($('[data-model="2"]').getAttribute('aria-checked')).toBe('true');
    expect($('.price').textContent).toContain('1,33 €');
    expect($('[data-cart]').textContent).toContain('3,99 €');
  });

  it('choisit la taille, la couleur et montre les zones', () => {
    click('[data-model="0"]');
    expect($('[data-model="0"]').getAttribute('aria-checked')).toBe('true');
    expect($('[data-cart]')).toBeNull(); // lot noir épuisé partout
    click('[data-model="2"]');
    const zone = $('.zone[data-zone="pointe"]');
    zone.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect($('.zone-info').textContent).toContain('Pointe renforcée');
    click('[data-cart]');
    expect($('#coach').hidden).toBe(false);
  });

  it('propose un profil quand le visiteur ouvre beaucoup de jargon', () => {
    click('button[data-profile="regulier"]');
    for (const t of document.querySelectorAll('.term')) t.dispatchEvent(new Event('focus'));
    const terms = document.querySelectorAll('.term').length;
    if (terms >= 3) {
      expect($('#coach').textContent).toContain('Je découvre');
      $('#coach .btn-main').click();
      expect(document.body.dataset.profile).toBe('debutant');
    }
  });

  it('adapte le contenu au profil', () => {
    click('button[data-profile="expert"]');
    expect(document.body.dataset.profile).toBe('expert');
    expect($('.specs')).not.toBeNull();
    expect($('button[data-profile="expert"]').getAttribute('aria-checked')).toBe('true');
    expect(location.search).toContain('profil=expert');
    click('button[data-profile="debutant"]');
    expect($('.specs')).toBeNull();
  });

  it('trie et filtre les avis, répond aux questions', () => {
    const chip = document.querySelectorAll('[data-review-theme]')[1];
    const theme = chip.dataset.reviewTheme;
    chip.click();
    expect($(`[data-review-theme="${theme}"]`).getAttribute('aria-pressed')).toBe('true');
    click('[data-ask]');
    expect($('.ask-answer').textContent).toContain('39/42');
    $('#ask-input').value = 'comment les laver ?';
    $('.ask-form').dispatchEvent(new Event('submit', { cancelable: true }));
    expect($('.ask-answer').textContent).toContain('Source');
  });

  it('se métamorphose en cockpit technique pour le vélo', () => {
    click('button[data-product="velo"]');
    expect(document.body.dataset.template).toBe('technique');
    expect($('#pname').textContent).toContain('GRVL');
    expect($('#live').textContent).toContain('cockpit technique');

    const h = $('#height');
    h.value = '192';
    h.dispatchEvent(new Event('input'));
    expect($('#height-out').textContent).toBe('192 cm');
    h.dispatchEvent(new Event('change'));
    expect($('[data-size="XL"]').classList.contains('is-rec')).toBe(true);

    click('[data-size="S"]');
    expect($('[data-size="S"]').getAttribute('aria-checked')).toBe('true');
    click('[data-photo="1"]');
    click('[data-terrain="route"]');
    expect($('[data-terrain="route"]').getAttribute('aria-checked')).toBe('true');
    const rider = $('#rider');
    rider.value = '110';
    rider.dispatchEvent(new Event('change'));
    $('#load').value = '20';
    $('#load').dispatchEvent(new Event('change'));
    expect(document.body.textContent).toContain('charge maximale');
  });

  it('montre plus de détails techniques en expert', () => {
    click('button[data-profile="regulier"]');
    const parts = document.querySelectorAll('.features details').length;
    expect($('table.per-size')).toBeNull();
    click('button[data-profile="expert"]');
    expect(document.querySelectorAll('.features details').length).toBeGreaterThan(parts);
    expect($('table.per-size')).not.toBeNull();
    const d = $('.features details');
    d.open = false;
    d.open = true;
    d.dispatchEvent(new Event('toggle'));
  });

  it("offre les réglages d'accessibilité", () => {
    click('[data-a11y="clean"]');
    click('[data-a11y="contrast"]');
    click('[data-a11y="readable"]');
    click('[data-a11y="bigger"]');
    click('[data-a11y="bigger"]');
    click('[data-a11y="smaller"]');
    expect(document.body.classList.contains('a11y-clean')).toBe(true);
    expect(document.body.classList.contains('a11y-contrast')).toBe(true);
    expect(document.body.classList.contains('a11y-readable')).toBe(true);
    expect(document.documentElement.style.getPropertyValue('--scale')).toBe('1.1');
    expect($('[data-a11y="clean"]').getAttribute('aria-pressed')).toBe('true');
    expect(JSON.parse(localStorage.getItem('cameleon')).a11y.contrast).toBe(true);
    click('[data-a11y="speak"]'); // pas de synthèse vocale dans jsdom : message d'information
    expect($('#coach').textContent).toContain('synthèse vocale');
  });

  it('lit le résumé à voix haute quand le navigateur le permet', () => {
    const spoken = [];
    window.speechSynthesis = { speaking: false, speak: (u) => spoken.push(u), cancel: vi.fn() };
    window.SpeechSynthesisUtterance = function (text) {
      this.text = text;
    };
    click('[data-a11y="speak"]');
    expect(spoken[0].text).toContain('Gravel');
    expect($('[data-a11y="speak"]').getAttribute('aria-pressed')).toBe('true');
    spoken[0].onend();
    window.speechSynthesis.speaking = true;
    click('[data-a11y="speak"]');
    expect(window.speechSynthesis.cancel).toHaveBeenCalled();
  });

  it('navigue au clavier dans les groupes de boutons', () => {
    const group = $('[role=radiogroup][aria-label="Produit"]');
    $('button[data-product="velo"]').focus();
    group.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.body.dataset.template).toBe('quotidien');
    group.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  });

  it('remplace une photo absente par un dessin', () => {
    const im = $('img[data-fallback]');
    im.dispatchEvent(new Event('error'));
    expect($('.img-fallback svg')).not.toBeNull();
  });
});
