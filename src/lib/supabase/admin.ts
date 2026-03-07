import "server-only";

import { createClient } from "@supabase/supabase-js";

function getEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}

function getServerPrivilegedKey(): string {
  // New Supabase key model: sb_secret_...
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (secretKey) {
    return secretKey;
  }

  // Legacy compatibility during migration.
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (serviceRoleKey) {
    return serviceRoleKey;
  }

  throw new Error(
    "Missing SUPABASE_SECRET_KEY (preferred) or SUPABASE_SERVICE_ROLE_KEY (legacy fallback)."
  );
}

export function createAdminClient() {
  const supabaseUrl = getEnv("NEXT_PUBLIC_SUPABASE_URL");
  const privilegedKey = getServerPrivilegedKey();

  return createClient(supabaseUrl, privilegedKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
