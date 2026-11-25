import type { Actor } from "../lib/actor";
import type { AuthContext } from "../lib/supabase";
import type { SessionProfile } from "../modules/me/me.service";

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext;
      profile?: SessionProfile;
      /** Set on the content API only. */
      actor?: Actor;
    }
  }
}

export {};
