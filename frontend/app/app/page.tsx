"use client";

import { FolderSimplePlusIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";

export default function AppHomePage() {
  const { profile } = useAuth();

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="space-y-2">
        <h1 className="font-heading text-3xl font-bold tracking-tight">
          Welcome back{profile ? `, ${profile.displayName ?? profile.username}` : ""}
        </h1>
        <p className="text-muted-foreground">Pick up a project or start something new.</p>
      </div>
      <Button size="lg" nativeButton={false} render={<Link href="/app/projects" />}>
        <FolderSimplePlusIcon />
        Your projects
      </Button>
    </div>
  );
}
