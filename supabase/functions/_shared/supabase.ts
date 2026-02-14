import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

export const createSupabaseClient = (authToken?: string) => {
  // SUPABASE_URL is automatically available in Edge Functions
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  // We set this as SERVICE_ROLE_KEY (can't use SUPABASE_ prefix)
  const serviceRoleKey = Deno.env.get('SERVICE_ROLE_KEY')!;

  // Use service role for elevated privileges (cron jobs, admin operations)
  // Optionally include user auth token in headers for user-scoped operations
  return createClient(supabaseUrl, serviceRoleKey, {
    global: {
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : {}
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    }
  });
};
