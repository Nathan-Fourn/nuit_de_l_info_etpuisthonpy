// Moteur de la vitrine Caméléon : calculs, coach, tri des avis (fonctions pures).
import { describe, it, expect } from 'vitest';
import {
  answer,
  createProfileSensor,
  esc,
  explain,
  gearDevelopments,
  pricePerPair,
  recommendFrame,
  socksSize,
  tyrePressure,
} from '../../public/assets/js/decathlon/coach.js';
import { classify, rankReviews, summarize } from '../../public/assets/js/decathlon/reviews.js';
import products from '../../public/assets/data/products.json' with { type: 'json' };

const socks = products.find((p) => p.slug === 'chaussettes');
const bike = products.find((p) => p.slug === 'velo');

describe('données produit', () => {
  it('contient les deux produits officiels avec leurs gabarits', () => {
    expect(socks.template).toBe('quotidien');
    expect(bike.template).toBe('technique');
    for (const p of [socks, bike]) {
      expect(p.pitch.debutant && p.pitch.regulier && p.pitch.expert).toBeTruthy();
      expect(p.forYou.expert.length).toBeGreaterThan(0);
      expect(p.models[0].sizes.length).toBeGreaterThan(0);
    }
    expect(bike.sizeChart.map((c) => c.size)).toEqual(['XS', 'S', 'M', 'L', 'XL']);
  });
});

describe('coach : textes', () => {
  const glossary = { gravel: 'vélo route + chemins', 'tubeless ready': 'sans chambre à air possible', tubeless: 'x' };

  it('échappe le HTML', () => {
    expect(esc('<b a="1">&\'')).toBe('&lt;b a=&quot;1&quot;&gt;&amp;&#39;');
    expect(esc(null)).toBe('');
  });

  it('explique le jargon selon le profil', () => {
    const deb = explain('Un gravel tubeless ready, vraiment gravel.', glossary, 'debutant');
    expect(deb).toContain('data-term="gravel"');
    expect(deb).toContain('data-term="tubeless ready"'); // le terme le plus long gagne
    expect(deb.match(/term-def/g)).toHaveLength(2); // définition écrite une seule fois par terme
    const reg = explain('Un gravel.', glossary, 'regulier');
    expect(reg).toContain('<dfn');
    expect(reg).not.toContain('term-def');
    expect(explain('Un gravel.', glossary, 'expert')).toBe('Un gravel.');
    expect(explain('<script>', {}, 'debutant')).toBe('&lt;script&gt;');
    expect(explain('degravelage', glossary, 'debutant')).toBe('degravelage'); // pas au milieu d'un mot
  });
});

describe('coach : vélo', () => {
  it('conseille la taille du cadre', () => {
    expect(recommendFrame(178, bike.sizeChart).size).toBe('M');
    expect(recommendFrame(140, bike.sizeChart)).toMatchObject({ size: null });
    expect(recommendFrame(210, bike.sizeChart).reason).toContain('trop petit');
    expect(recommendFrame('abc', bike.sizeChart)).toBeNull();
    const between = recommendFrame(10, [
      { size: 'A', min: 5, max: 10 },
      { size: 'B', min: 10, max: 15 },
    ]);
    expect(between).toMatchObject({ size: 'A', between: ['A', 'B'] });
  });

  it('calcule les développements', () => {
    const d = gearDevelopments();
    expect(d).toHaveLength(12);
    expect(d[0].meters).toBeCloseTo(8.25, 1);
    expect(d.at(-1).meters).toBeCloseTo(2.06, 1);
  });

  it('conseille une pression dans la plage officielle', () => {
    expect(tyrePressure({ riderKg: 75 }).bar).toBe(2.9);
    expect(tyrePressure({ riderKg: 75, terrain: 'route' }).bar).toBe(3.3);
    expect(tyrePressure({ riderKg: 45, terrain: 'boue' }).bar).toBe(2.5);
    expect(tyrePressure({ riderKg: 120 }).bar).toBe(3.5);
    expect(tyrePressure({ riderKg: 100, loadKg: 20 }).overload).toContain('110');
    expect(tyrePressure({ riderKg: 70, terrain: 'inconnu' }).tip).toContain('compromis');
    expect(tyrePressure({ riderKg: 0 })).toBeNull();
  });
});

describe('coach : chaussettes', () => {
  it('convertit la pointure', () => {
    expect(socksSize(36)).toBe('35/38');
    expect(socksSize(42.5)).toBe('39/42');
    expect(socksSize(45)).toBe('43/46');
    expect(socksSize(50)).toBeNull();
    expect(socksSize('x')).toBeNull();
    expect(pricePerPair(3)).toBe(1);
  });
});

describe('coach : capteur de profil', () => {
  it('propose débutant ou expert après trois signaux, jamais tout seul', () => {
    const s = createProfileSensor();
    s.record('term');
    s.record('term');
    expect(s.suggestion('regulier')).toBeNull();
    s.record('term');
    expect(s.suggestion('regulier').profile).toBe('debutant');
    expect(s.suggestion('debutant')).toBeNull();
    s.reset();
    ['tech', 'tech', 'tech', 'ask'].forEach((k) => s.record(k));
    expect(s.suggestion('regulier').profile).toBe('expert');
  });
});

describe('coach : questions au produit', () => {
  it('répond aux questions fréquentes du vélo', () => {
    expect(answer('Quelle taille pour 1m78 ?', bike).text).toMatch(/^Taille M/);
    expect(answer('taille pour 1.90', bike).text).toMatch(/XL/);
    expect(answer('quelle taille ?', bike).text).toContain('Tableau officiel');
    expect(answer('Quelle pression pour 80 kg ?', bike).text).toContain('80 kg');
    expect(answer('il est lourd ?', bike).text).toContain('10,88');
    expect(answer('garantie ?', bike).source).toBe('Garantie');
    expect(answer('prix ?', bike).text).toContain('€');
    expect(answer("qu'y a-t-il dans la boîte ?", bike).source).toBe('Les petites choses à savoir');
    expect(answer('cadre en alu ?', bike).source).toBe('Composition');
  });

  it('répond aux questions fréquentes des chaussettes', () => {
    expect(answer('pointure 41', socks).text).toContain('39/42');
    expect(answer('quelle taille ?', socks).text).toContain('35/38');
    expect(answer('comment les laver ?', socks).source).toBe("Conseils d'entretien");
    // Le lot épuisé à 3 € ne compte pas : « dès 1,26 € », pas « dès 1 € ».
    expect(answer('combien ça coûte ?', socks).text).toBe('De 3,79 € à 3,99 € le lot de 3, soit dès 1,26 € la paire.');
    // Espace des milliers : le navigateur met une espace fine insécable, on la ramène à une espace simple.
    expect(answer('prix ?', bike).text.replace(/\s/g, ' ')).toBe('1 149,99 €, le même prix dans toutes les tailles.');
    expect(answer('pour le tennis ?', socks).source).toBe('Sports');
    expect(answer('poids ?', socks).text).toContain('lot');
  });

  it('cherche dans la fiche et cite la source, ou avoue ne pas savoir', () => {
    const a = answer('les freins hydrauliques ?', bike);
    expect(a.source).toBeTruthy();
    expect(answer('zzzz qwerty', socks).source).toBeNull();
  });
});

describe('avis', () => {
  const reviews = [
    { author: 'A', rating: 5, text: 'Simple et facile pour un premier vélo' },
    { author: 'B', rating: 5, text: 'Transmission Apex précise, rendement top' },
    { author: 'C', rating: 4, text: 'Bon prix' },
    { author: 'D', rating: 5, text: 'Confort au top' },
    { author: 'E', rating: 2, text: 'Livraison lente' },
  ];

  it('classe les avis par thème', () => {
    expect(classify(reviews[0])).toContain('simplicite');
    expect(classify(reviews[1])).toContain('performance');
    expect(classify({ text: 'rien' })).toEqual([]);
  });

  it('trie selon le profil et garde un avis critique visible', () => {
    expect(rankReviews(reviews, 'debutant')[0].author).toBe('A');
    expect(rankReviews(reviews, 'expert')[0].author).toBe('B');
    const top = rankReviews(reviews, 'expert', { limit: 3 });
    expect(top).toHaveLength(3);
    expect(top.some((r) => r.rating <= 3)).toBe(true);
    expect(rankReviews(reviews, 'inconnu', { theme: 'prix' }).map((r) => r.author)).toEqual(['C']);
  });

  it('résume points forts et faibles', () => {
    const s = summarize(reviews);
    expect(s.find((x) => x.key === 'service')).toMatchObject({ pos: 0, neg: 1 });
    expect(summarize(bike.reviews).length).toBeGreaterThan(2);
  });
});
