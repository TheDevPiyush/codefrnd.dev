"use client";

import { EnvelopeSimpleIcon } from "@phosphor-icons/react";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { mailto } from "@/lib/site";

/** Opens a pre-filled deletion request email (includes the signed-in account's details). */
export function DeleteAccountRequest() {
  const { profile, user } = useAuth();

  const lines = [
    "Please delete my CodeFrnd account and all of its data.",
    "",
    `Account email: ${user?.email ?? "<the email you sign in with>"}`,
    `Username: ${profile ? `@${profile.username}` : "<your username>"}`,
    "",
    "I understand this cannot be undone.",
  ];

  return (
    <Button
      variant="destructive"
      size="lg"
      nativeButton={false}
      render={<a href={mailto("Delete my CodeFrnd account", lines.join("\n"))} />}
    >
      <EnvelopeSimpleIcon />
      Request account deletion
    </Button>
  );
}
