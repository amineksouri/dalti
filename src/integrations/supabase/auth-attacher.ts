import { createMiddleware } from '@tanstack/react-start';

export const attachSupabaseAuth = createMiddleware({ type: 'function' }).client(async ({ next }) => {
  const outgoing = new Headers();
  // Explicit headers passed by invokeService are merged after middleware headers by Start.
  // Thus the owner token remains distinct from the default platform session.
  if (!outgoing.has('Authorization')) {
    const { supabase } = await import('./client');
    const { data: { session } } = await supabase.auth.getSession();
    if (session) outgoing.set('Authorization', `Bearer ${session.access_token}`);
  }
  return next({ headers: outgoing });
});
