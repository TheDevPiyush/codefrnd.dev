"use client";

import { ErrorCode, type PublicUser, type UpdateProfileInput } from "@codefrnd/shared";
import { SignOutIcon } from "@phosphor-icons/react";
import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { UserAvatar } from "@/components/auth/user-avatar";
import { UsernameField, useUsernameCheck } from "@/components/auth/username-field";
import { DeleteAccountRequest } from "@/components/delete-account-request";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { ApiError, apiFetch } from "@/lib/api";

const SIGN_IN_METHODS: Record<string, string> = { email: "Email code", github: "GitHub" };

export function ProfileSettings() {
  const { profile, user, role, signOut } = useAuth();
  // The app shell renders pages only once signed in with a profile.
  if (!profile) return null;

  const name = profile.displayName ?? profile.username;
  const provider = user?.app_metadata.provider;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-5 rounded-4xl bg-card p-6 shadow-md ring-1 ring-foreground/5 dark:ring-foreground/10">
        <UserAvatar profile={profile} className="size-20 text-2xl" />
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-heading text-xl font-bold">{name}</p>
            {role !== "USER" && (
              <Badge variant="secondary">{role === "ADMIN" ? "Admin" : "Mod"}</Badge>
            )}
          </div>
          <p className="truncate text-muted-foreground">@{profile.username}</p>
        </div>
      </div>

      {/* Keyed so the form starts over from what was saved. */}
      <ProfileForm key={`${profile.username}:${profile.displayName}`} profile={profile} />

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>Only you can see this.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="truncate font-medium">{user?.email ?? "Not set"}</dd>
            </div>
            <div className="space-y-1">
              <dt className="text-muted-foreground">Signs in with</dt>
              <dd className="font-medium">
                {(provider && SIGN_IN_METHODS[provider]) ?? provider ?? "Unknown"}
              </dd>
            </div>
          </dl>
          <Separator />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-medium">Delete account</p>
              <p className="text-muted-foreground">
                We remove your profile, projects and run history for good.
              </p>
            </div>
            <DeleteAccountRequest />
          </div>
        </CardContent>
        <CardFooter>
          <Button variant="outline" onClick={() => void signOut()}>
            <SignOutIcon />
            Sign out
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

function ProfileForm({ profile }: { profile: PublicUser }) {
  const { setProfile } = useAuth();
  const [username, setUsername] = useState(profile.username);
  const [displayName, setDisplayName] = useState(profile.displayName ?? "");
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const check = useUsernameCheck(username, profile.username);

  const changes: UpdateProfileInput = {
    ...(check.normalized &&
      check.normalized !== profile.username && { username: check.normalized }),
    ...(displayName.trim() !== (profile.displayName ?? "") && {
      displayName: displayName.trim() || null,
    }),
  };
  const dirty = Object.keys(changes).length > 0;

  const save = useMutation({
    mutationFn: () =>
      apiFetch<PublicUser>("/me/profile", { method: "PATCH", body: JSON.stringify(changes) }),
    onSuccess: (updated) => {
      setProfile(updated);
      toast.success("Profile saved");
    },
    onError: (err) => {
      if (err instanceof ApiError && err.code === ErrorCode.Conflict) setUsernameError(err.message);
      else toast.error(err instanceof ApiError ? err.message : "Couldn't save your profile");
    },
  });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (dirty && !check.error) save.mutate();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Public profile</CardTitle>
        <CardDescription>Your name and handle on CodeFrnd.</CardDescription>
      </CardHeader>
      <form onSubmit={onSubmit} className="contents">
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="profile-display-name">Display name</FieldLabel>
            <Input
              id="profile-display-name"
              autoComplete="name"
              maxLength={60}
              placeholder={profile.username}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </Field>
          <UsernameField
            id="profile-username"
            check={check}
            error={usernameError}
            onChange={(value) => {
              setUsername(value);
              setUsernameError(null);
            }}
          />
        </CardContent>
        <CardFooter className="justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            disabled={!dirty || save.isPending}
            onClick={() => {
              setUsername(profile.username);
              setDisplayName(profile.displayName ?? "");
              setUsernameError(null);
            }}
          >
            Reset
          </Button>
          <Button
            type="submit"
            disabled={!dirty || !!check.error || check.checking || save.isPending}
          >
            {save.isPending && <Spinner />}
            Save changes
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
