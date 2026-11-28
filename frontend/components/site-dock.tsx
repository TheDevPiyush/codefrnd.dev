"use client";

import {
  BookOpenTextIcon,
  ChalkboardTeacherIcon,
  HouseIcon,
  SignInIcon,
  SquaresFourIcon,
  VideoCameraIcon,
} from "@phosphor-icons/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { MobileDock } from "@/components/mobile-dock";
import { COHORTS_HREF } from "@/lib/billing";

/** Sections of the home page with their own dock button. */
const SECTIONS = ["learn", "mentor"] as const;
type Section = (typeof SECTIONS)[number];

/** Which of the home page's sections fills the middle of the screen, if any. */
function useSectionInView(enabled: boolean) {
  const [section, setSection] = useState<Section | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const visible = new Set<Section>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as Section;
          if (entry.isIntersecting) visible.add(id);
          else visible.delete(id);
        }
        setSection(SECTIONS.find((id) => visible.has(id)) ?? null);
      },
      // A thin band across the middle of the screen.
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const id of SECTIONS) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [enabled]);
  return enabled ? section : null;
}

/**
 * The public site's bottom dock on phones. Every link is a full page load: /cohorts is served
 * without the cross-origin isolation the other pages and the app have. On the home page, the
 * button for the section you're reading lights up.
 */
export function SiteDock() {
  const pathname = usePathname();
  const { status, openSignIn } = useAuth();
  const home = pathname === "/";
  const section = useSectionInView(home);

  return (
    <MobileDock
      label="Site"
      items={[
        { label: "Home", icon: HouseIcon, href: "/", fullLoad: true, active: home && !section },
        {
          label: "Learn",
          icon: BookOpenTextIcon,
          href: "/#learn",
          fullLoad: true,
          active: section === "learn",
        },
        {
          label: "Mentor",
          icon: ChalkboardTeacherIcon,
          href: "/#mentor",
          fullLoad: true,
          active: section === "mentor",
        },
        {
          label: "Cohorts",
          icon: VideoCameraIcon,
          href: COHORTS_HREF,
          fullLoad: true,
          active: pathname === COHORTS_HREF || pathname.startsWith(`${COHORTS_HREF}/`),
        },
        status === "authenticated"
          ? { label: "Dashboard", icon: SquaresFourIcon, href: "/app", fullLoad: true }
          : {
              label: "Sign in",
              icon: SignInIcon,
              onClick: () =>
                openSignIn({
                  returnTo: "/app",
                  // A full page load into the app, which may be isolated where this page isn't.
                  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- see above
                  onSuccess: () => window.location.assign("/app"),
                }),
            },
      ]}
    />
  );
}
