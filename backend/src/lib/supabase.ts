import { createClient } from "@supabase/supabase-js";
import { env } from "../env";

const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});

export interface AuthContext {
  userId: string;
  email: string | null;
  metadata: Record<string, unknown>;
}

// With asymmetric signing keys this is a local JWKS signature check, no network call.
export async function verifyAccessToken(token: string): Promise<AuthContext | null> {
  try {
    const { data, error } = await supabase.auth.getClaims(token);
    if (error || !data) return null;

    const { claims } = data;
    // Anonymous Supabase users also have role "authenticated".
    if (claims.role !== "authenticated" || !claims.sub || claims.is_anonymous) return null;

    return {
      userId: claims.sub,
      email: claims.email ?? null,
      metadata: claims.user_metadata ?? {},
    };
  } catch {
    return null;
  }
}
