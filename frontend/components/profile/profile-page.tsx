"use client";

import { GearSixIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { ActivityOverview } from "@/components/activity/activity-overview";
import { useAuth } from "@/components/auth/auth-provider";
import { UserAvatar } from "@/components/auth/user-avatar";
import { PanelTabs } from "@/components/practice/panel-tabs";
import { ProfileSettings } from "@/components/profile/profile-settings";
import { ProgressOverview } from "@/components/progress/progress-overview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export type ProfileTab = "overview" | "settings";

/** Who you are at the top, then your progress or your settings, one tab at a time. */
export function ProfilePage({ tab: linkedTab }: { tab: ProfileTab | null }) {
  const { profile, role } = useAuth();
  const [tab, setTab] = useState<ProfileTab>(linkedTab ?? "overview");

  // The tab goes in the URL, so "Settings" can be linked to directly.
  function choose(next: ProfileTab) {
    setTab(next);
    const params = new URLSearchParams(window.location.search);
    params.set("tab", next);
    window.history.replaceState(null, "", `?${params}`);
  }

  // The app shell renders pages only once signed in with a profile.
  if (!profile) return null;
  const name = profile.displayName ?? profile.username;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-center gap-5 rounded-4xl bg-card p-6 shadow-sm ring-1 ring-foreground/5 dark:ring-foreground/10">
        <UserAvatar profile={profile} className="size-20 text-2xl" />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate font-heading text-2xl font-bold tracking-tight">{name}</h1>
            {role !== "USER" && (
              <Badge variant="secondary">{role === "ADMIN" ? "Admin" : "Mod"}</Badge>
            )}
          </div>
          <p className="truncate text-muted-foreground">@{profile.username}</p>
        </div>
        {tab === "overview" && (
          <Button variant="outline" onClick={() => choose("settings")}>
            <GearSixIcon />
            Edit profile
          </Button>
        )}
      </header>

      <PanelTabs
        value={tab}
        onChange={choose}
        className="border-b"
        tabs={[
          { value: "overview", label: "Overview" },
          { value: "settings", label: "Settings" },
        ]}
      />

      {tab === "overview" ? (
        <div className="space-y-10">
          <section aria-labelledby="profile-progress" className="space-y-4">
            <h2 id="profile-progress" className="font-heading text-xl font-semibold">
              Progress
            </h2>
            <ProgressOverview />
          </section>
          <section aria-labelledby="profile-activity" className="space-y-4">
            <h2 id="profile-activity" className="font-heading text-xl font-semibold">
              Streak and activity
            </h2>
            <ActivityOverview />
          </section>
        </div>
      ) : (
        <div className="max-w-3xl">
          <ProfileSettings />
        </div>
      )}
    </div>
  );
}
