import { describe, it, expect } from 'vitest';
import {
  renderProduct,
  suggestSize,
  suggestFrame,
  getAdaptedPitch,
  filterReviews,
} from '../../public/assets/js/products/renderer.js';
import { setDict } from '../../public/assets/js/i18n.js';
import mock from '../../public/assets/mock/products.mock.json' with { type: 'json' };

setDict({});

describe('renderer produit', () => {
  it('rend les chaussettes en mise en page simple', () => {
    expect(renderProduct(mock[0])).toContain('product--simple');
  });

  it('rend le vélo en mise en page technique', () => {
    expect(renderProduct(mock[1])).toContain('product--tech');
  });

  it('rejette un type inconnu', () => {
    expect(() => renderProduct({ type: 'x' })).toThrow();
  });

  it('échappe le HTML', () => {
    const p = { ...mock[0], name_fr: '<script>' };
    expect(renderProduct(p)).not.toContain('<script>');
    expect(renderProduct(p)).toContain('&lt;script&gt;');
  });

  it('suggère pointure et taille de cadre', () => {
    expect(suggestSize(24)).toBe('39-42');
    expect(suggestFrame(180)).toBe('L');
  });

  it('adapte le discours selon le niveau sportif et filtre les avis', () => {
    expect(getAdaptedPitch(mock[1].data, 'beginner')).toContain('12 vitesses');
    expect(getAdaptedPitch(mock[1].data, 'expert')).toContain('6061');
    expect(filterReviews(mock[1].data.reviews, 'terrain')).toHaveLength(1);
    expect(filterReviews(mock[1].data.reviews, 'all')).toHaveLength(3);
  });

  it('active le mode lecture épurée', () => {
    const html = renderProduct(mock[0], { interactive: true, cleanMode: true, profile: 'beginner' });
    expect(html).toContain('product--clean');
    expect(html).not.toContain('smart-reviews');
  });
});
