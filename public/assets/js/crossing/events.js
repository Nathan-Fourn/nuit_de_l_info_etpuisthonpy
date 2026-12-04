import { t, loadLang } from '../i18n.js';
import { toast } from '../ui/toast.js';

export async function handleEvent(name, { openQuiz } = {}) {
  const body = document.body;
  switch (name) {
    case 'shake':
      body.classList.add('shake');
      setTimeout(() => body.classList.remove('shake'), 2500);
      toast(t('event.shake'), 'info');
      break;
    case 'tunnel':
      body.classList.add('theme-dark');
      toast(t('event.tunnel'), 'info');
      break;
    case 'customs':
      await loadLang('en');
      toast(t('event.customs'), 'info');
      break;
    case 'family':
      toast(t('event.family'), 'info', 6000);
      openQuiz?.();
      break;
    case 'back':
      await loadLang('fr');
      body.classList.remove('theme-dark');
      toast(t('event.back'), 'info');
      break;
  }
}
