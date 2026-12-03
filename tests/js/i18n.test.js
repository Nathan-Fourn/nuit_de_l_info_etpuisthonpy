import { describe, it, expect } from 'vitest';
import { t, setDict } from '../../public/assets/js/i18n.js';
import fr from '../../public/assets/i18n/fr.json' with { type: 'json' };
import en from '../../public/assets/i18n/en.json' with { type: 'json' };

describe('i18n', () => {
  it('interpole les paramètres', () => {
    setDict({ a: 'Score {score}' });
    expect(t('a', { score: 3 })).toBe('Score 3');
  });

  it('renvoie la clé si absente', () => {
    setDict({});
    expect(t('x.y')).toBe('x.y');
  });

  it('fr.json et en.json ont les mêmes clés', () => {
    expect(Object.keys(fr).sort()).toEqual(Object.keys(en).sort());
  });
});
