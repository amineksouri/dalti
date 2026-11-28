import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

// Separate key and broadcast channel: neither login nor local logout touches platform sessions.
export const ownerClient = createClient<Database>(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      storageKey: 'dalti-owner-auth',
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  },
);