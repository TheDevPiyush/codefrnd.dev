"use client";

import type { ComponentProps } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";

type SignInButtonProps = Omit<ComponentProps<typeof Button>, "onClick"> & {
  /** Where to return after an OAuth / magic-link redirect. Defaults to the current URL. */
  returnTo?: string;
  /** Runs after sign-in completes in this tab. */
  onSignedIn?: () => void;
};

/** Opens the sign-in modal. Drop it anywhere; it accepts all Button props. */
export function SignInButton({
  returnTo,
  onSignedIn,
  children = "Sign in",
  ...props
}: SignInButtonProps) {
  const { openSignIn } = useAuth();
  return (
    <Button {...props} onClick={() => openSignIn({ returnTo, onSuccess: onSignedIn })}>
      {children}
    </Button>
  );
}
