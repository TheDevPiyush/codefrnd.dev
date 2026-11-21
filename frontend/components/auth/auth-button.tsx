"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { SignInButton } from "@/components/auth/sign-in-button";
import { UserMenu } from "@/components/auth/user-menu";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/** Header slot: sign-in button, "finish sign-up", or the user menu. */
export function AuthButton() {
  const { status, openSignIn } = useAuth();

  switch (status) {
    case "loading":
      return <Skeleton className="size-8 rounded-full" />;
    case "anonymous":
      return <SignInButton size="sm" />;
    case "needs-profile":
      return (
        <Button size="sm" variant="outline" onClick={() => openSignIn()}>
          Finish sign-up
        </Button>
      );
    case "authenticated":
      return <UserMenu />;
  }
}
