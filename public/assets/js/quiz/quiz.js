import { API } from '../config.js';
import { t, getLang } from '../i18n.js';

const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
  );

export function score(answers, questions) {
  return answers.filter((a, i) => a === questions[i]?.answer).length;
}

async function fetchQuizWithFallback(lang) {
  try {
    const apiRes = await fetch(`api/quiz.php?lang=${encodeURIComponent(lang)}`);
    if (apiRes.ok) {
      return await apiRes.json();
    }
  } catch {
    // Repli propre sur le mock si PHP/MariaDB n'est pas configuré en local
  }
  const mockRes = await fetch(API.quiz(lang));
  return mockRes.json();
}

export async function openQuiz() {
  const lang = getLang();
  const all = await fetchQuizWithFallback(lang);
  const questions = all.map((q) => ({
    question: q.question ?? q[`question_${lang}`],
    choices: q.choices ?? q[`choices_${lang}`],
    answer: q.answer,
  }));

  let dlg = document.getElementById('quiz-dialog');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'quiz-dialog';
    dlg.setAttribute('aria-labelledby', 'quiz-title');
    document.body.appendChild(dlg);
  }
  const answers = [];
  let i = 0;

  function render() {
    if (i >= questions.length) {
      dlg.innerHTML = `<h2 id="quiz-title">${esc(t('quiz.title'))}</h2>
        <p>${esc(t('quiz.score', { score: score(answers, questions), total: questions.length }))}</p>
        <button id="q-close">OK</button>`;
      dlg.querySelector('#q-close').onclick = () => dlg.close();
      return;
    }
    const q = questions[i];
    dlg.innerHTML = `<h2 id="quiz-title">${esc(t('quiz.title'))}</h2><p>${esc(q.question)}</p>
      <div class="choices">${q.choices.map((c, k) => `<button data-k="${k}">${esc(c)}</button>`).join('')}</div>
      <p id="q-fb" role="status"></p>`;
    dlg.querySelectorAll('.choices button').forEach((b) => {
      b.onclick = () => {
        const k = Number(b.dataset.k);
        answers.push(k);
        dlg.querySelector('#q-fb').textContent =
          k === q.answer ? t('quiz.good') : t('quiz.bad', { answer: q.choices[q.answer] });
        dlg.querySelectorAll('.choices button').forEach((x) => {
          x.disabled = true;
        });
        setTimeout(() => {
          i++;
          render();
        }, 1500);
      };
    });
  }

  render();
  dlg.showModal();
}
