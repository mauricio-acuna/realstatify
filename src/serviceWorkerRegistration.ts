import { Workbox } from 'workbox-window';

export function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    const wb = new Workbox('/sw.js');

    wb.addEventListener('waiting', () => {
      if (confirm('Nueva versión disponible. ¿Deseas actualizar?')) {
        wb.messageSW({ type: 'SKIP_WAITING' });
      }
    });

    wb.register();
  }
}
