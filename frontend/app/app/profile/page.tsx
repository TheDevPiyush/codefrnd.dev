import type { Metadata } from "next";
import { ProfilePage } from "@/components/profile/profile-page";

export const metadata: Metadata = { title: "Profile" };

export default async function Page({ searchParams }: PageProps<"/app/profile">) {
  const { tab } = await searchParams;
  return <ProfilePage tab={tab === "overview" || tab === "settings" ? tab : null} />;
}
