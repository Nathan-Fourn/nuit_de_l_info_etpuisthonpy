import { createTimeline } from './timeline.js';
import { handleEvent } from './events.js';
import { applyDom } from '../i18n.js';
import { openQuiz } from '../quiz/quiz.js';

export function initCrossing(root = document.getElementById('crossing')) {
  if (!root) {
    return;
  }
  root.innerHTML = `
    <h2 data-i18n="crossing.title"></h2>
    <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
      <div class="progress__bar"></div><span class="progress__train" aria-hidden="true">🚄</span>
    </div>
    <p><span data-i18n="crossing.remaining"></span> : <strong id="cx-time">--:--</strong></p>
    <button id="cx-demo" data-i18n="crossing.demo"></button>
    <button id="cx-real" data-i18n="crossing.real"></button>
    <button id="cx-stop" data-i18n="crossing.stop" hidden></button>`;
  applyDom(root);

  const bar = root.querySelector('.progress__bar');
  const train = root.querySelector('.progress__train');
  const pb = root.querySelector('.progress');
  const time = root.querySelector('#cx-time');
  let tl;

  function run(mode) {
    tl?.stop();
    root.querySelector('#cx-stop').hidden = false;
    tl = createTimeline({
      mode,
      onTick: ({ progress, remainingMs }) => {
        const pct = Math.round(progress * 100);
        bar.style.width = `${pct}%`;
        train.style.left = `${pct}%`;
        pb.setAttribute('aria-valuenow', String(pct));
        const s = Math.ceil(remainingMs / 1000);
        time.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
      },
      onEvent: (n) => handleEvent(n, { openQuiz }),
      onEnd: () => {
        root.querySelector('#cx-stop').hidden = true;
      },
    });
    tl.start();
  }

  root.querySelector('#cx-demo').onclick = () => run('demo');
  root.querySelector('#cx-real').onclick = () => run('real');
  root.querySelector('#cx-stop').onclick = () => {
    tl?.stop();
    root.querySelector('#cx-stop').hidden = true;
    document.body.classList.remove('theme-dark');
  };
}
