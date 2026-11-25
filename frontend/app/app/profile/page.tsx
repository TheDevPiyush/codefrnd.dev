import type { Metadata } from "next";
import { ProfileSettings } from "@/components/profile/profile-settings";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight">Profile</h1>
        <p className="text-muted-foreground">How you appear on CodeFrnd, and your account.</p>
      </div>
      <ProfileSettings />
    </div>
  );
}
