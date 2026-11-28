import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@4';

const application = z.object({
  name: z.string().trim().min(1).max(150), category: z.enum(['salon', 'beauty', 'restaurant', 'medical', 'dental', 'hospital', 'garage', 'other']),
  email: z.string().trim().email().max(255), phone: z.string().trim().min(6).max(30),
  wilaya_id: z.coerce.number().int().min(1).max(69), city: z.string().trim().min(1).max(150), address: z.string().trim().min(1).max(500),
  legal_status: z.enum(['auto_entrepreneur', 'sole_trader', 'eurl', 'sarl', 'spa', 'spas', 'snc', 'scs', 'sca', 'groupement']),
  registration_number: z.string().trim().max(100), tax_number: z.string().trim().max(100), nis: z.string().trim().max(100), ai: z.string().trim().max(100),
}).strict();
const schema = z.object({ fullName: z.string().trim().min(1).max(100), password: z.string().min(6).max(128), application, accepted: z.literal(true) }).strict();
const digest = async (value: string, algorithm = 'SHA-256') => Array.from(new Uint8Array(await crypto.subtle.digest(algorithm, new TextEncoder().encode(value)))).map((n) => n.toString(16).padStart(2, '0')).join('');

Deno.serve(async (req) => {
  const send = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return send({ error: 'Invalid request' }, 405);
  const admin = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', { auth: { persistSession: false } });
  let userId: string | undefined;
  const uploaded: { bucket: string; path: string }[] = [];
  try {
    if (Number(req.headers.get('content-length') ?? 0) > 210 * 1024 * 1024) return send({ error: 'filesLimit' }, 400);
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown';
    const limit = await admin.rpc('reserve_business_registration', { _key: `ip:${await digest(ip)}`, _limit: 5, _seconds: 3600 });
    if (limit.error) throw limit.error;
    if (!limit.data) return send({ error: 'registrationRateLimit' }, 429);
    const form = await req.formData();
    const parsed = schema.safeParse(JSON.parse(String(form.get('registration'))));
    if (!parsed.success) return send({ error: 'invalidRegistration' }, 400);
    const { fullName, password, application: app } = parsed.data;
    if (app.email.toLowerCase() === 'avrid.agency@gmail.com') return send({ error: 'Access denied' }, 403);
    const emailLimit = await admin.rpc('reserve_business_registration', { _key: `email:${await digest(app.email.toLowerCase())}`, _limit: 1, _seconds: 60 });
    if (!emailLimit.data) return send({ error: 'registrationRateLimit' }, 429);
    const files = (['document', 'logo', 'photo'] as const).flatMap((kind) => form.getAll(kind).map((file) => ({ file, kind })));
    if (files.filter((item) => item.kind === 'document').length !== 1) return send({ error: 'proofRequired' }, 400);
    if (files.length > 20) return send({ error: 'filesLimit' }, 400);
    if (files.filter((item) => item.kind === 'logo').length > 1) return send({ error: 'logoLimit' }, 400);
    for (const item of files) {
      if (!(item.file instanceof File) || !item.file.size || item.file.size > 10 * 1024 * 1024) return send({ error: item.kind === 'document' ? 'proofInvalid' : 'imageInvalid' }, 400);
      const bytes = new Uint8Array(await item.file.slice(0, 16).arrayBuffer());
      const signature = new TextDecoder().decode(bytes);
      const actualType = signature.startsWith('%PDF-') ? 'application/pdf'
        : bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 ? 'image/jpeg'
        : bytes[0] === 137 && signature.slice(1, 4) === 'PNG' ? 'image/png'
        : signature.startsWith('RIFF') && signature.slice(8, 12) === 'WEBP' ? 'image/webp' : '';
      const allowed = item.kind === 'document' ? ['application/pdf', 'image/jpeg', 'image/png'] : ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowed.includes(actualType) || actualType !== item.file.type) return send({ error: item.kind === 'document' ? 'proofInvalid' : 'imageInvalid' }, 400);
    }
    const commune = await admin.from('administrative_communes').select('name').eq('wilaya_id', app.wilaya_id).eq('name', app.city).maybeSingle();
    if (!commune.data) return send({ error: 'Invalid wilaya and commune' }, 400);
    // Keep the existing leaked-password rule even though admin.createUser sends no email.
    const hash = (await digest(password, 'SHA-1')).toUpperCase();
    const breached = await fetch(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`, { headers: { 'Add-Padding': 'true' }, signal: AbortSignal.timeout(8000) });
    if (!breached.ok) throw new Error('Password check unavailable');
    if ((await breached.text()).split('\n').some((line) => line.split(':')[0] === hash.slice(5) && Number(line.split(':')[1]) > 0)) return send({ error: 'weak_password' }, 400);
    // createUser (not signUp/inviteUser) deliberately sends NO confirmation/invitation email.
    // The account remains unconfirmed and cannot sign in before a manually controlled decision.
    const created = await admin.auth.admin.createUser({ email: app.email.toLowerCase(), password, email_confirm: false,
      user_metadata: { full_name: fullName, phone: app.phone, account_type: 'business', business_application: app },
    });
    if (created.error || !created.data.user) return send({ error: 'registrationUnavailable' }, 400);
    userId = created.data.user.id;
    const business = await admin.from('businesses').select('id').eq('owner_id', userId).eq('status', 'pending').single();
    if (business.error || !business.data) throw new Error('Application unavailable');
    for (const item of files) {
      if (!(item.file instanceof File)) throw new Error('Invalid file');
      const bucket = item.kind === 'document' ? 'business-documents' : 'business-media';
      const extension = ({ 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as Record<string, string>)[item.file.type];
      const path = `${userId}/${business.data.id}/${crypto.randomUUID()}.${extension}`;
      const stored = await admin.storage.from(bucket).upload(path, item.file, { contentType: item.file.type });
      if (stored.error) throw stored.error;
      uploaded.push({ bucket, path });
      const linked = await admin.from('business_files').insert({ business_id: business.data.id, kind: item.kind, path, label: item.file.name.slice(0, 200) });
      if (linked.error) throw linked.error;
    }
    return send({ ok: true });
  } catch {
    // Compensate failed uploads; never leave a successful-looking application without its proof.
    for (const item of uploaded) await admin.storage.from(item.bucket).remove([item.path]);
    if (userId) {
      await admin.rpc('cleanup_account_data', { _user: userId });
      await admin.auth.admin.deleteUser(userId);
    }
    return send({ error: 'Operation could not be completed' }, 400);
  }
});