import "server-only";
import { createClient } from "@/lib/supabase/server";

export interface ServerUser {
  id: string;
  email: string | null;
}

export async function getServerUser(): Promise<ServerUser | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub || claims.role !== "authenticated") return null;
  return { id: claims.sub, email: claims.email ?? null };
}
