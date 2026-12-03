import { describe, it, expect } from 'vitest';
import { eventsDue, createTimeline, EVENTS } from '../../public/assets/js/crossing/timeline.js';

describe('timeline', () => {
  it('ne déclenche rien au début', () => {
    expect(eventsDue(0, new Set())).toHaveLength(0);
  });

  it('déclenche les événements dus une seule fois', () => {
    const fired = new Set([0]);
    const due = eventsDue(0.31, fired);
    expect(due.map((e) => e.name)).toEqual(['tunnel']);
  });

  it('déclenche tous les événements à 100 %', () => {
    expect(eventsDue(1, new Set())).toHaveLength(EVENTS.length);
  });

  it('termine et appelle onEnd', () => {
    let t = 0;
    let ended = false;
    const tl = createTimeline({
      mode: 'demo',
      now: () => t,
      onEnd: () => {
        ended = true;
      },
    });
    tl.start();
    t = 120_000;
    tl.tick();
    expect(ended).toBe(true);
  });
});
