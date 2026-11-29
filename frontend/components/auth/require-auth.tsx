"use client";

import { can, type Permission } from "@codefrnd/shared";
import { useCallback, useEffect, type ReactNode } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { SignInButton } from "@/components/auth/sign-in-button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "@/components/route-progress";

/** `guard(save)` runs `save` now when signed in, otherwise after sign-in completes. */
export function useRequireAuth() {
  const { status, openSignIn } = useAuth();
  const guard = useCallback(
    <Args extends unknown[]>(fn: (...args: Args) => void) =>
      (...args: Args) => {
        if (status === "authenticated") fn(...args);
        else openSignIn({ onSuccess: () => fn(...args) });
      },
    [status, openSignIn],
  );
  return { status, guard };
}

export function RequireAuth({
  children,
  fallback,
  loading,
}: {
  children: ReactNode;
  fallback?: ReactNode;
  loading?: ReactNode;
}) {
  const { status } = useAuth();
  if (status === "authenticated") return children;
  if (status === "loading") return loading ?? <Skeleton className="h-32 w-full rounded-xl" />;
  return (
    fallback ?? (
      <Card>
        <CardHeader>
          <CardTitle>Sign in to continue</CardTitle>
          <CardDescription>You need a CodeFrnd account for this.</CardDescription>
        </CardHeader>
        <CardFooter>
          <SignInButton />
        </CardFooter>
      </Card>
    )
  );
}

export function RequirePermission({
  permission,
  children,
}: {
  permission: Permission;
  children: ReactNode;
}) {
  const { status, role } = useAuth();
  const router = useRouter();
  const allowed = status === "authenticated" && can(role, permission);
  // Nothing says the page exists: anyone without access just lands on the app's home.
  useEffect(() => {
    if (status !== "loading" && !allowed) router.replace("/app");
  }, [status, allowed, router]);
  return allowed ? children : null;
}
