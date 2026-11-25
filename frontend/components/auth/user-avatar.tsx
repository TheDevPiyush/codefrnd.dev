"use client";

import type { PublicUser } from "@codefrnd/shared";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function UserAvatar({
  profile,
  className,
}: {
  profile: Omit<PublicUser, "id">;
  className?: string;
}) {
  const name = profile.displayName ?? profile.username;
  return (
    <Avatar className={className}>
      {profile.avatarUrl && <AvatarImage src={profile.avatarUrl} alt="" />}
      <AvatarFallback>{name.slice(0, 2).toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}
