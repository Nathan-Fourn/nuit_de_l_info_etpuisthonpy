import { t } from './i18n.js';
import { toast } from './ui/toast.js';

export function initNetwork() {
  window.addEventListener('offline', () => {
    document.body.classList.add('is-offline');
    toast(t('net.offline'), 'warn', 6000);
  });
  window.addEventListener('online', () => {
    document.body.classList.remove('is-offline');
    toast(t('net.online'), 'ok');
  });
  const c = navigator.connection;
  if (c) {
    c.addEventListener('change', () => {
      if (['slow-2g', '2g'].includes(c.effectiveType)) {
        toast(t('net.degraded'), 'warn');
      }
    });
  }
}
