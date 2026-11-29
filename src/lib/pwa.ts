import { registerSW } from 'virtual:pwa-register';

function isRefusedContext() {
  const hostname = window.location.hostname.toLowerCase();
  const firstLabel = hostname.split('.')[0];
  const previewDomain = hostname.endsWith('.lovable.app') || hostname.endsWith('.gpt-eng.com') || hostname.endsWith('.gptengineer.run');
  return !import.meta.env.PROD
    || window.top !== window.self
    || (previewDomain && /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(firstLabel))
    || hostname === 'project--dd816eee-e1f3-4d92-8abb-f09dfe4b2090-dev.lovable.app'
    || hostname === 'lovableproject.com' || hostname.endsWith('.lovableproject.com')
    || hostname === 'lovableproject-dev.com' || hostname.endsWith('.lovableproject-dev.com')
    || hostname === 'beta.lovable.dev' || hostname.endsWith('.beta.lovable.dev')
    || new URLSearchParams(window.location.search).get('sw') === 'off';
}

async function removeAppWorker() {
  if (!('serviceWorker' in navigator)) return;
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(registrations.filter((registration) => registration.active?.scriptURL.endsWith('/sw.js') || registration.installing?.scriptURL.endsWith('/sw.js') || registration.waiting?.scriptURL.endsWith('/sw.js')).map((registration) => registration.unregister()));
}

export function registerAppWorker() {
  if (isRefusedContext()) {
    void removeAppWorker();
    return;
  }
  registerSW({ immediate: true });
}
