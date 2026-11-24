"use client";

import { UsernameSchema, type UsernameAvailability } from "@codefrnd/shared";
import { useEffect, useState } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { apiFetch } from "@/lib/api";

type Availability =
  | { state: "idle" }
  | { state: "checking"; username: string }
  | { state: "done"; result: UsernameAvailability };

/**
 * Validates a username as it's typed and checks with the API (debounced) that it's free.
 * `current` is the user's own username, which needs no check.
 */
export function useUsernameCheck(username: string, current?: string) {
  const [availability, setAvailability] = useState<Availability>({ state: "idle" });

  const parsed = UsernameSchema.safeParse(username);
  const normalized = parsed.success ? parsed.data : null;
  const toCheck = normalized !== current ? normalized : null;

  useEffect(() => {
    if (!toCheck) return;
    const timer = setTimeout(() => {
      setAvailability({ state: "checking", username: toCheck });
      apiFetch<UsernameAvailability>(`/usernames/${encodeURIComponent(toCheck)}`)
        .then((result) => setAvailability({ state: "done", result }))
        .catch(() => setAvailability({ state: "idle" }));
    }, 350);
    return () => clearTimeout(timer);
  }, [toCheck]);

  const result =
    availability.state === "done" && availability.result.username === toCheck
      ? availability.result
      : null;

  return {
    username,
    normalized,
    result,
    checking: availability.state === "checking" && availability.username === toCheck,
    error:
      (username && !parsed.success ? parsed.error.issues[0]?.message : null) ??
      (result && !result.available ? result.reason : null),
    taken: result?.available === false,
  };
}

export function UsernameField({
  id,
  check,
  error,
  onChange,
  autoFocus,
}: {
  id: string;
  check: ReturnType<typeof useUsernameCheck>;
  /** A server error from submitting, shown over the live check. */
  error?: string | null;
  onChange: (value: string) => void;
  autoFocus?: boolean;
}) {
  const shownError = error ?? check.error;

  return (
    <Field data-invalid={shownError ? true : undefined}>
      <FieldLabel htmlFor={id}>Username</FieldLabel>
      <Input
        id={id}
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        autoFocus={autoFocus}
        required
        value={check.username}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={shownError ? true : undefined}
      />
      {shownError ? (
        <FieldError>{shownError}</FieldError>
      ) : (
        <FieldDescription className="flex items-center gap-2">
          {check.checking && <Spinner />}
          {check.checking
            ? "Checking…"
            : check.result?.available
              ? `@${check.result.username} is available`
              : "Letters, numbers, - and _"}
        </FieldDescription>
      )}
    </Field>
  );
}
