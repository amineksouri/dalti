import { z } from 'zod';
import type { SupabaseClient } from '@supabase/supabase-js';
import { businessRegister } from './business-register.functions';
import { discardSignup } from './discard-signup.functions';
import { ownerActions } from './owner-actions.functions';
import { ownerAuth } from './owner-auth.functions';
import { payments } from './payments.functions';
import { webPush } from './web-push.functions';

const Payload = z.object({
  ok: z.boolean().optional(),
  error: z.unknown().optional().transform((value) => value === undefined ? undefined : typeof value === 'string' ? value : 'Operation could not be completed'),
  tokens: z.object({ access_token: z.string(), refresh_token: z.string() }).optional(),
  publicKey: z.string().optional(),
  sent: z.number().optional(),
  deleted: z.boolean().optional(),
});
const services = { 'business-register': businessRegister, 'discard-signup': discardSignup,
  'owner-actions': ownerActions, 'owner-auth': ownerAuth, payments, 'web-push': webPush };
export type ServiceName = keyof typeof services;
// Keep the UI's existing result contract, including readable errors for non-2xx replies.
export async function invokeService(client: SupabaseClient, name: ServiceName, options: { body?: unknown } = {}) {
  try {
    const { data: { session } } = await client.auth.getSession();
    const headers: Record<string, string> = {};
    if (session) headers['Authorization'] = `Bearer ${session.access_token}`;
    const result = await services[name]({ data: options.body ?? {}, headers });
    const data = Payload.parse(JSON.parse(result.payload));
    return { data, error: result.status >= 400 ? new Error(String(data?.['error'] ?? 'Operation could not be completed')) : null };
  } catch (error) {
    return { data: null, error: error instanceof Error ? error : new Error('Operation could not be completed') };
  }
}
