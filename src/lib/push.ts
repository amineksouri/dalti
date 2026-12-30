import { invokeService } from "@/lib/migrated-services";
import { supabase } from '@/integrations/supabase/client';

export const PUSH_ASKED_KEY = 'dalti-push-asked';

function toKey(base64: string) {
  const padded = (base64 + '='.repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}

/** The app's service worker, only present in the installed/published app (never in previews). */
export async function appWorker() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return null;
  return (await navigator.serviceWorker.getRegistration('/')) ?? null;
}

export async function subscribePush(lang: string) {
  const registration = await appWorker();
  if (!registration || Notification.permission !== 'granted') return false;
  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    const { data, error } = await invokeService(supabase, 'web-push', { body: { action: 'key' } });
    if (error || !data?.publicKey) return false;
    subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toKey(data.publicKey) });
  }
  const json = subscription.toJSON();
  const { error } = await invokeService(supabase, 'web-push', {
    body: { action: 'subscribe', lang: ['fr', 'en', 'ar'].includes(lang) ? lang : 'fr', subscription: { endpoint: json.endpoint, keys: json.keys } },
  });
  return !error;
}

/** Delivers alerts the backend queued after a queue change. */
export function dispatchPush() {
  void invokeService(supabase, 'web-push', { body: { action: 'dispatch' } });
}
