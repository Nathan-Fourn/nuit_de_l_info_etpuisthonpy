export const EVENTS = [
  { at: 0.15, name: 'shake' },
  { at: 0.30, name: 'tunnel' },
  { at: 0.45, name: 'customs' },
  { at: 0.60, name: 'family' },
  { at: 0.75, name: 'shake' },
  { at: 0.88, name: 'back' },
];

export const DURATIONS = { demo: 120_000, real: 35 * 60_000 };

export function eventsDue(progress, fired) {
  return EVENTS.map((e, i) => ({ ...e, i })).filter(
    (e) => progress >= e.at && !fired.has(e.i)
  );
}

export function createTimeline({ mode = 'demo', onTick, onEvent, onEnd, now = () => Date.now() }) {
  const total = DURATIONS[mode] ?? DURATIONS.demo;
  const fired = new Set();
  let start = 0;
  let timer = null;

  function stop() {
    clearInterval(timer);
    timer = null;
  }

  function tick() {
    const elapsed = now() - start;
    const progress = Math.min(elapsed / total, 1);
    eventsDue(progress, fired).forEach((e) => {
      fired.add(e.i);
      onEvent?.(e.name);
    });
    onTick?.({ progress, remainingMs: Math.max(total - elapsed, 0) });
    if (progress >= 1) {
      stop();
      onEnd?.();
    }
  }

  function startTl() {
    start = now();
    fired.clear();
    timer = setInterval(tick, 250);
    tick();
  }

  return { start: startTl, stop, tick };
}
