import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';
import { isPublicSupabaseKey } from './publicSupabaseKey';

function isProjectUrl(value: string | undefined): value is string {
  if (!value || !URL.canParse(value)) {
    return false;
  }

  const url = new URL(value);
  return (
    url.hostname !== 'your-project.supabase.co' &&
    (url.protocol === 'https:' ||
      (url.protocol === 'http:' &&
        (url.hostname === 'localhost' || url.hostname === '127.0.0.1')))
  );
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabasePublicKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

function createSupabaseClient() {
  if (!isProjectUrl(supabaseUrl) || !isPublicSupabaseKey(supabasePublicKey)) {
    return null;
  }

  return createClient<Database>(supabaseUrl, supabasePublicKey, {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: 'pkce',
      persistSession: true,
    },
  });
}

export const supabase = createSupabaseClient();
export const isSupabaseConfigured = supabase !== null;

export const supabaseSetupMessage =
  'Secure Citizen access is unavailable because Supabase is not configured. No account information has been collected or sent. Configure the project URL and public anon/publishable key in a local .env.local file; never use a service-role or secret key in the browser.';
