"use client";

import type { MeResponse, PublicUser, Role } from "@codefrnd/shared";
import type { User } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { AuthDialog } from "@/components/auth/auth-dialog";
import { apiFetch } from "@/lib/api";
import { afterSignIn, currentUrl, safeReturnTo } from "@/lib/return-to";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "@/components/route-progress";

export type AuthStatus = "loading" | "anonymous" | "needs-profile" | "authenticated";

export interface OpenSignInOptions {
  /** Where an OAuth / magic-link redirect comes back to. Defaults to the current URL. */
  returnTo?: string;
  onSuccess?: () => void;
}

interface AuthContextValue {
  status: AuthStatus;
  user: User | null;
  profile: PublicUser | null;
  role: Role;
  /** Free until the learner buys a tier (and when signed out). */
  plan: MeResponse["plan"];
  openSignIn: (options?: OpenSignInOptions) => void;
  signOut: () => Promise<void>;
  /** Swaps in the profile the API returned after an edit. */
  setProfile: (profile: PublicUser) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const FREE_PLAN: MeResponse["plan"] = { tier: "free", until: null };

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside <AuthProvider>");
  return value;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [me, setMe] = useState<MeResponse | null>(null);
  const [meFailedFor, setMeFailedFor] = useState<string | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [returnTo, setReturnTo] = useState("/");
  const pendingSuccess = useRef<(() => void) | null>(null);

  // Calling Supabase inside this callback can deadlock, so /api/me is fetched in a separate effect.
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser((prev) => {
        const next = session?.user ?? null;
        return prev?.id === next?.id && prev?.updated_at === next?.updated_at ? prev : next;
      });
      setSessionChecked(true);
    });
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  const userId = user?.id ?? null;
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    apiFetch<MeResponse>("/me")
      .then((res) => {
        if (!cancelled) setMe(res);
      })
      .catch(() => {
        if (cancelled) return;
        setMeFailedFor(userId);
        toast.error("Couldn't reach the server", {
          description: "Your account details didn't load.",
        });
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const currentMe = me?.id === userId ? me : null;
  let status: AuthStatus;
  if (!sessionChecked) status = "loading";
  else if (!userId) status = "anonymous";
  else if (!currentMe) status = meFailedFor === userId ? "anonymous" : "loading";
  else status = currentMe.profile ? "authenticated" : "needs-profile";

  // Streak days follow the user's own clock, so the API keeps the browser's time zone.
  const storedTimeZone = status === "authenticated" ? currentMe?.timeZone : undefined;
  useEffect(() => {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!storedTimeZone || storedTimeZone === timeZone) return;
    apiFetch("/me/profile", { method: "PATCH", body: JSON.stringify({ timeZone }) })
      .then(() => setMe((prev) => (prev ? { ...prev, timeZone } : prev)))
      .catch(() => {});
  }, [storedTimeZone]);

  const [prevStatus, setPrevStatus] = useState(status);
  if (status !== prevStatus) {
    setPrevStatus(status);
    if (status === "needs-profile") setDialogOpen(true);
    if (status === "authenticated") setDialogOpen(false);
  }

  useEffect(() => {
    if (status !== "authenticated") return;
    const run = pendingSuccess.current;
    pendingSuccess.current = null;
    run?.();
  }, [status]);

  const openSignIn = useCallback(
    (options: OpenSignInOptions = {}) => {
      if (status === "authenticated") {
        options.onSuccess?.();
        return;
      }
      const here = currentUrl();
      const target = afterSignIn(options.returnTo ? safeReturnTo(options.returnTo) : here);
      setReturnTo(target);
      // An email code signs in without leaving the page, so go where an OAuth redirect would land.
      // It's a full page load: the app may be isolated where the page sign-in started on isn't.
      pendingSuccess.current =
        options.onSuccess ?? (target !== here ? () => window.location.assign(target) : null);
      setDialogOpen(true);
    },
    [status],
  );

  // ?auth_error=… comes back from the OAuth callback; ?signin=1&next=… from the /app gate in proxy.ts.
  useEffect(() => {
    const url = new URL(window.location.href);
    const error = url.searchParams.get("auth_error");
    const wantsSignIn = url.searchParams.has("signin");
    if (!error && !wantsSignIn) return;

    const next = safeReturnTo(url.searchParams.get("next"));
    for (const param of ["auth_error", "signin", "next"]) url.searchParams.delete(param);
    window.history.replaceState(window.history.state, "", url);

    if (error) toast.error("Sign-in failed", { description: error });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the URL on mount
    if (wantsSignIn) openSignIn({ returnTo: next, onSuccess: () => router.push(next) });
  }, [openSignIn, router]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setMe(null);
    toast.success("Signed out");
    if (window.location.pathname.startsWith("/app")) router.push("/");
  }, [supabase, router]);

  const setProfile = useCallback((profile: PublicUser) => {
    setMe((prev) => (prev ? { ...prev, profile } : prev));
  }, []);

  const onProfileCreated = useCallback(
    (created: PublicUser) => {
      setProfile(created);
      toast.success(`Welcome, @${created.username}!`);
    },
    [setProfile],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      profile: currentMe?.profile ?? null,
      role: currentMe?.role ?? "USER",
      plan: currentMe?.plan ?? FREE_PLAN,
      openSignIn,
      signOut,
      setProfile,
    }),
    [status, user, currentMe, openSignIn, signOut, setProfile],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      <AuthDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) pendingSuccess.current = null;
        }}
        status={status}
        user={user}
        returnTo={returnTo}
        onProfileCreated={onProfileCreated}
      />
    </AuthContext.Provider>
  );
}
