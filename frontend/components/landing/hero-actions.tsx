"use client";

import { ArrowRightIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { SignInButton } from "@/components/auth/sign-in-button";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/components/route-progress";

export function StartCodingButton({ label = "Start coding" }: { label?: string }) {
  const { status } = useAuth();
  const router = useRouter();

  if (status === "authenticated") {
    return (
      <Button size="lg" nativeButton={false} render={<Link href="/app" />}>
        Open CodeFrnd
        <ArrowRightIcon data-icon="inline-end" />
      </Button>
    );
  }
  return (
    <SignInButton size="lg" returnTo="/app" onSignedIn={() => router.push("/app")}>
      {label}
      <ArrowRightIcon data-icon="inline-end" />
    </SignInButton>
  );
}
