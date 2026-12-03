import { describe, expect, it } from 'vitest';

export function checkMemoryBudget(usedMb, limitMb = 300) {
  return {
    withinBudget: usedMb <= limitMb,
    remainingMb: Number((limitMb - usedMb).toFixed(2)),
  };
}

describe('Salle Automobile - budget mémoire Red Bull', () => {
  it('valide un usage sous la limite de 300 Mo', () => {
    const result = checkMemoryBudget(185.5, 300);
    expect(result.withinBudget).toBe(true);
    expect(result.remainingMb).toBe(114.5);
  });

  it('détecte un dépassement au-delà de 300 Mo', () => {
    const result = checkMemoryBudget(320, 300);
    expect(result.withinBudget).toBe(false);
    expect(result.remainingMb).toBe(-20);
  });
});
