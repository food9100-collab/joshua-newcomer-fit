import { createClient } from "@supabase/supabase-js";

import { getSupabaseConfig } from "@/lib/env";

export function getSupabaseAdminClient() {
  const { url, serviceRoleKey } = getSupabaseConfig();

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
}
