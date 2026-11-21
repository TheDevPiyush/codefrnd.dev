import type { AuthContext } from "../lib/supabase";
import type { SessionProfile } from "../modules/me/me.service";

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext;
      profile?: SessionProfile;
    }
  }
}

export {};
