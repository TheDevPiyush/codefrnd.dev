"use client";

import {
  UsernameSchema,
  suggestUsername,
  type PublicUser,
  type UsernameAvailability,
} from "@codefrnd/shared";
import { ArrowLeftIcon, GithubLogoIcon } from "@phosphor-icons/react";
import type { User } from "@supabase/supabase-js";
import { useEffect, useState, type FormEvent } from "react";
import type { AuthStatus } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Spinner } from "@/components/ui/spinner";
import { ApiError, apiFetch } from "@/lib/api";
import { authCallbackUrl, rememberReturnTo } from "@/lib/return-to";
import { createClient } from "@/lib/supabase/client";

/** Must match Auth → Providers → Email → "Email OTP Length" in Supabase (default 6). */
const OTP_LENGTH = 6;
/** Supabase allows one email per address every 60s by default. */
const RESEND_COOLDOWN_SECONDS = 60;

interface AuthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  status: AuthStatus;
  user: User | null;
  returnTo: string;
  onProfileCreated: (profile: PublicUser) => void;
}

/** The one sign-in modal, mounted by AuthProvider. Open it with `useAuth().openSignIn()`. */
export function AuthDialog({
  open,
  onOpenChange,
  status,
  user,
  returnTo,
  onProfileCreated,
}: AuthDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => onOpenChange(next)}>
      <DialogContent className="sm:max-w-sm">
        {status === "needs-profile" && user ? (
          <ProfileStep user={user} onCreated={onProfileCreated} />
        ) : user && status === "loading" ? (
          <div className="flex flex-col items-center gap-3 py-8 text-sm text-muted-foreground">
            <DialogTitle className="sr-only">Signing in</DialogTitle>
            <Spinner className="size-6" />
            Signing you in…
          </div>
        ) : (
          <SignInSteps returnTo={returnTo} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function SignInSteps({ returnTo }: { returnTo: string }) {
  const [email, setEmail] = useState<string | null>(null);
  return email ? (
    <CodeStep email={email} returnTo={returnTo} onBack={() => setEmail(null)} />
  ) : (
    <ChooseStep returnTo={returnTo} onCodeSent={setEmail} />
  );
}

function sendCode(email: string, returnTo: string) {
  rememberReturnTo(returnTo);
  return createClient().auth.signInWithOtp({
    email,
    // The email has both a code (typed here) and a link; the link lands on /auth/callback.
    options: { shouldCreateUser: true, emailRedirectTo: authCallbackUrl(returnTo) },
  });
}

function ChooseStep({
  returnTo,
  onCodeSent,
}: {
  returnTo: string;
  onCodeSent: (email: string) => void;
}) {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState<"github" | "email" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function signInWithGitHub() {
    setPending("github");
    setError(null);
    rememberReturnTo(returnTo);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "github",
      options: { redirectTo: authCallbackUrl(returnTo) },
    });
    // On success the browser is already navigating to GitHub.
    if (error) {
      setError(error.message);
      setPending(null);
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const address = email.trim();
    if (!address) return;
    setPending("email");
    setError(null);
    const { error } = await sendCode(address, returnTo);
    setPending(null);
    if (error) setError(error.message);
    else onCodeSent(address);
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Sign in to codefrnd</DialogTitle>
        <DialogDescription>New here? Signing in creates your account.</DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-4">
        <Button
          variant="outline"
          size="lg"
          disabled={pending !== null}
          onClick={() => void signInWithGitHub()}
        >
          {pending === "github" ? <Spinner /> : <GithubLogoIcon weight="fill" />}
          Continue with GitHub
        </Button>

        <FieldSeparator>or</FieldSeparator>

        <form onSubmit={(e) => void onSubmit(e)} className="flex flex-col gap-3">
          <Field data-invalid={error ? true : undefined}>
            <FieldLabel htmlFor="auth-email">Email</FieldLabel>
            <Input
              id="auth-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={error ? true : undefined}
            />
            {error && <FieldError>{error}</FieldError>}
          </Field>
          <Button type="submit" size="lg" disabled={pending !== null || !email.trim()}>
            {pending === "email" && <Spinner />}
            Continue with email
          </Button>
        </form>
      </div>
    </>
  );
}

function CodeStep({
  email,
  returnTo,
  onBack,
}: {
  email: string;
  returnTo: string;
  onBack: () => void;
}) {
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function verify(token: string) {
    setVerifying(true);
    setError(null);
    const { error } = await createClient().auth.verifyOtp({ email, token, type: "email" });
    // On success AuthProvider sees the new session and moves the modal on.
    if (error) {
      setError(error.message);
      setCode("");
      setVerifying(false);
    }
  }

  async function resend() {
    setError(null);
    setCooldown(RESEND_COOLDOWN_SECONDS);
    const { error } = await sendCode(email, returnTo);
    if (error) setError(error.message);
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Check your email</DialogTitle>
        <DialogDescription>
          We sent a {OTP_LENGTH}-digit code to <span className="text-foreground">{email}</span>.
          Enter it below, or click the link in the email.
        </DialogDescription>
      </DialogHeader>

      <Field data-invalid={error ? true : undefined} className="items-center">
        <FieldLabel htmlFor="auth-otp" className="sr-only">
          Sign-in code
        </FieldLabel>
        <InputOTP
          id="auth-otp"
          maxLength={OTP_LENGTH}
          value={code}
          onChange={setCode}
          onComplete={(value: string) => void verify(value)}
          disabled={verifying}
          autoFocus
          inputMode="numeric"
          autoComplete="one-time-code"
        >
          <InputOTPGroup>
            {Array.from({ length: OTP_LENGTH }, (_, i) => (
              <InputOTPSlot key={i} index={i} />
            ))}
          </InputOTPGroup>
        </InputOTP>
        {verifying && (
          <FieldDescription className="flex items-center gap-2">
            <Spinner /> Verifying…
          </FieldDescription>
        )}
        {error && <FieldError>{error}</FieldError>}
      </Field>

      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={onBack} disabled={verifying}>
          <ArrowLeftIcon />
          Different email
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => void resend()}
          disabled={verifying || cooldown > 0}
        >
          {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
        </Button>
      </div>
    </>
  );
}

function metadataString(user: User, key: string): string | undefined {
  const value: unknown = user.user_metadata[key];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

type Availability =
  | { state: "idle" }
  | { state: "checking"; username: string }
  | { state: "done"; result: UsernameAvailability };

function ProfileStep({
  user,
  onCreated,
}: {
  user: User;
  onCreated: (profile: PublicUser) => void;
}) {
  const [username, setUsername] = useState(() =>
    suggestUsername(metadataString(user, "user_name") ?? user.email),
  );
  const [displayName, setDisplayName] = useState(
    () => metadataString(user, "full_name") ?? metadataString(user, "name") ?? "",
  );
  const [availability, setAvailability] = useState<Availability>({ state: "idle" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsed = UsernameSchema.safeParse(username);
  const normalized = parsed.success ? parsed.data : null;
  const localError = username && !parsed.success ? parsed.error.issues[0]?.message : null;

  // Debounced server-side availability check for valid names.
  useEffect(() => {
    if (!normalized) return;
    const timer = setTimeout(() => {
      setAvailability({ state: "checking", username: normalized });
      apiFetch<UsernameAvailability>(`/usernames/${encodeURIComponent(normalized)}`)
        .then((result) => setAvailability({ state: "done", result }))
        .catch(() => setAvailability({ state: "idle" }));
    }, 350);
    return () => clearTimeout(timer);
  }, [normalized]);

  const result =
    availability.state === "done" && availability.result.username === normalized
      ? availability.result
      : null;
  const checking = availability.state === "checking" && availability.username === normalized;
  const usernameError = error ?? localError ?? (result && !result.available ? result.reason : null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!normalized) return;
    setSubmitting(true);
    setError(null);
    try {
      const profile = await apiFetch<PublicUser>("/me/profile", {
        method: "POST",
        body: JSON.stringify({
          username: normalized,
          ...(displayName.trim() && { displayName: displayName.trim() }),
        }),
      });
      onCreated(profile);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong, please try again");
      setSubmitting(false);
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Pick a username</DialogTitle>
        <DialogDescription>
          This is your public handle on codefrnd. You can change it later.
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={(e) => void onSubmit(e)} className="flex flex-col gap-4">
        <Field data-invalid={usernameError ? true : undefined}>
          <FieldLabel htmlFor="auth-username">Username</FieldLabel>
          <Input
            id="auth-username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus
            required
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setError(null);
            }}
            aria-invalid={usernameError ? true : undefined}
          />
          {usernameError ? (
            <FieldError>{usernameError}</FieldError>
          ) : (
            <FieldDescription className="flex items-center gap-2">
              {checking && <Spinner />}
              {checking
                ? "Checking…"
                : result?.available
                  ? `@${result.username} is available`
                  : "Letters, numbers, - and _"}
            </FieldDescription>
          )}
        </Field>

        <Field>
          <FieldLabel htmlFor="auth-display-name">
            Display name <span className="text-muted-foreground">(optional)</span>
          </FieldLabel>
          <Input
            id="auth-display-name"
            autoComplete="name"
            maxLength={60}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </Field>

        <Button
          type="submit"
          size="lg"
          disabled={submitting || !normalized || result?.available === false}
        >
          {submitting && <Spinner />}
          Continue
        </Button>
      </form>
    </>
  );
}
