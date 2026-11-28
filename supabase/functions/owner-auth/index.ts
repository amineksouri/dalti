import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@4';

const schema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('login'), email: z.string().email().max(255), password: z.string().min(6).max(128) }).strict(),
  z.object({ action: z.literal('authorize') }).strict(),
  z.object({ action: z.literal('logout') }).strict(),
]);
Deno.serve(async (req) => {
  const send = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return send({ error: 'Invalid request' }, 405);
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return send({ error: 'Invalid request' }, 400);
    const admin = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
    const client = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_ANON_KEY') ?? '', {
      auth: { persistSession: false },
      global: { headers: { Authorization: req.headers.get('authorization') ?? '' } },
    });
    let tokens: { access_token: string; refresh_token: string } | undefined;
    if (parsed.data.action === 'login') {
      // Normal users never have their credentials exchanged through this owner endpoint.
      if (parsed.data.email.toLowerCase() !== 'avrid.agency@gmail.com') return send({ error: 'Access denied' }, 403);
      const result = await client.auth.signInWithPassword({ email: parsed.data.email, password: parsed.data.password });
      if (result.error || !result.data.session) return send({ error: 'Invalid login credentials' }, 401);
      tokens = { access_token: result.data.session.access_token, refresh_token: result.data.session.refresh_token };
    }
    const { data: auth, error } = await client.auth.getUser();
    if (error || !auth.user) return send({ error: 'Authentication required' }, 401);
    const roles = await admin.from('user_roles').select('role').eq('user_id', auth.user.id);
    if (auth.user.email !== 'avrid.agency@gmail.com' || !auth.user.email_confirmed_at || !roles.data?.some((role) => role.role === 'platform_owner')) {
      if (tokens) await client.auth.signOut({ scope: 'local' });
      return send({ error: 'Access denied' }, 403);
    }
    // Derive the session key from server-verified claims, never from a submitted identifier.
    const key = await client.rpc('owner_session_key');
    const session = z.string().uuid().safeParse(key.data);
    if (!session.success) return send({ error: 'Access denied' }, 403);
    if (parsed.data.action === 'logout') {
      const revoked = await admin.from('owner_auth_sessions').update({ revoked_at: new Date().toISOString() }).eq('session_id', session.data).eq('user_id', auth.user.id);
      if (revoked.error) throw revoked.error;
    } else {
      const saved = await admin.from('owner_auth_sessions').upsert({ session_id: session.data, user_id: auth.user.id, revoked_at: null });
      if (saved.error) throw saved.error;
    }
    return send({ ok: true, ...(tokens ? { tokens } : {}) });
  } catch {
    return send({ error: 'Operation could not be completed' }, 400);
  }
});