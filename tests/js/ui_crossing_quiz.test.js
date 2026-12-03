// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { API } from '../../public/assets/js/config.js';
import { loadLang, getLang, onLangChange, applyDom, setDict } from '../../public/assets/js/i18n.js';
import { toast } from '../../public/assets/js/ui/toast.js';
import { initNetwork } from '../../public/assets/js/network.js';
import { handleEvent } from '../../public/assets/js/crossing/events.js';
import { initCrossing } from '../../public/assets/js/crossing/crossing.js';
import { openQuiz, score } from '../../public/assets/js/quiz/quiz.js';
import { mountProduct, suggestSize, suggestFrame } from '../../public/assets/js/products/renderer.js';
import fr from '../../public/assets/i18n/fr.json' with { type: 'json' };
import en from '../../public/assets/i18n/en.json' with { type: 'json' };
import quizMock from '../../public/assets/mock/quiz.mock.json' with { type: 'json' };
import productsMock from '../../public/assets/mock/products.mock.json' with { type: 'json' };

describe('UI, Crossing, Quiz et Produits (jsdom)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = '';
    document.body.className = '';
    setDict(fr, 'fr');
    HTMLDialogElement.prototype.showModal = vi.fn();
    HTMLDialogElement.prototype.close = vi.fn();

    globalThis.fetch = vi.fn(async (url) => {
      if (String(url).includes('/en.json')) return { json: async () => en };
      if (String(url).includes('/fr.json')) return { json: async () => fr };
      if (String(url).includes('quiz')) return { json: async () => quizMock };
      if (String(url).includes('products')) return { json: async () => productsMock };
      return { json: async () => ({}) };
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('gère les URLs API et loadLang / onLangChange / applyDom', async () => {
    expect(API.quiz('fr')).toBe('/assets/mock/quiz.mock.json');
    expect(API.product('socks')).toBe('/assets/mock/products.mock.json');

    const cb = vi.fn();
    onLangChange(cb);
    document.body.innerHTML = '<span data-i18n="crossing.title"></span>';
    await loadLang('en');
    expect(getLang()).toBe('en');
    expect(cb).toHaveBeenCalledWith('en');
    expect(document.querySelector('span').textContent).toBe(en['crossing.title']);
    applyDom();
  });

  it('affiche et retire les toasts', () => {
    toast('Hello', 'ok', 1000);
    expect(document.querySelector('#toasts .toast--ok').textContent).toBe('Hello');
    vi.advanceTimersByTime(1000);
    expect(document.querySelectorAll('#toasts .toast')).toHaveLength(0);
  });

  it('réagit aux événements réseau offline / online / connexion faible', () => {
    const listeners = {};
    Object.defineProperty(navigator, 'connection', {
      configurable: true,
      value: {
        effectiveType: '2g',
        addEventListener: (ev, fn) => {
          listeners[ev] = fn;
        },
      },
    });
    initNetwork();
    window.dispatchEvent(new Event('offline'));
    expect(document.body.classList.contains('is-offline')).toBe(true);
    window.dispatchEvent(new Event('online'));
    expect(document.body.classList.contains('is-offline')).toBe(false);
    listeners.change();
    expect(document.querySelectorAll('#toasts .toast--warn').length).toBeGreaterThanOrEqual(2);
  });

  it('exécute tous les événements de traversée', async () => {
    const openQuizSpy = vi.fn();
    await handleEvent('shake');
    expect(document.body.classList.contains('shake')).toBe(true);
    vi.advanceTimersByTime(2500);
    expect(document.body.classList.contains('shake')).toBe(false);

    await handleEvent('tunnel');
    expect(document.body.classList.contains('theme-dark')).toBe(true);

    await handleEvent('customs');
    expect(getLang()).toBe('en');

    await handleEvent('family', { openQuiz: openQuizSpy });
    expect(openQuizSpy).toHaveBeenCalledOnce();

    await handleEvent('back');
    expect(getLang()).toBe('fr');
    expect(document.body.classList.contains('theme-dark')).toBe(false);
  });

  it('pilote la barre de traversée (demo, real, stop)', () => {
    document.body.innerHTML = '<section id="crossing"></section>';
    initCrossing();
    document.querySelector('#cx-demo').click();
    expect(document.querySelector('#cx-stop').hidden).toBe(false);
    vi.advanceTimersByTime(120_000);
    expect(document.querySelector('#cx-stop').hidden).toBe(true);

    document.querySelector('#cx-real').click();
    document.querySelector('#cx-stop').click();
    expect(document.querySelector('#cx-stop').hidden).toBe(true);
  });

  it('ouvre et complète le quiz bilingue', async () => {
    expect(score([0, 1, 0], quizMock)).toBe(2);
    await openQuiz();
    for (let i = 0; i < quizMock.length; i++) {
      document.querySelector('#quiz-dialog .choices button[data-k="0"]').click();
      vi.advanceTimersByTime(1500);
    }
    expect(document.querySelector('#quiz-dialog').textContent).toContain('3 / 3');
    document.querySelector('#q-close').click();
    expect(HTMLDialogElement.prototype.close).toHaveBeenCalled();
  });

  it('monte les fiches produits et calcule toutes les tailles', async () => {
    expect(suggestSize(20)).toBe('35-38');
    expect(suggestSize(28)).toBe('43-46');
    expect(suggestFrame(155)).toBe('S');
    expect(suggestFrame(170)).toBe('M');
    expect(suggestFrame(195)).toBe('XL');

    const root = document.createElement('div');
    await mountProduct('socks', root);
    expect(root.dataset.type).toBe('socks');
    const footInput = root.querySelector('#foot');
    footInput.value = '24';
    footInput.dispatchEvent(new Event('input'));
    expect(root.querySelector('#size-out').textContent).toBe('39-42');

    await mountProduct('bike', root);
    expect(root.dataset.type).toBe('bike');
    const heightInput = root.querySelector('#height');
    heightInput.value = '180';
    heightInput.dispatchEvent(new Event('input'));
    expect(root.querySelector('#size-out').textContent).toBe('L');
  });
});
