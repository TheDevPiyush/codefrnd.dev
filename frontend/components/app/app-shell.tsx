"use client";

import { can, type Permission } from "@codefrnd/shared";
import {
  BookOpenTextIcon,
  ChalkboardTeacherIcon,
  ClockCounterClockwiseIcon,
  FolderSimpleIcon,
  GaugeIcon,
  HouseIcon,
  KeyIcon,
  ListChecksIcon,
  PuzzlePieceIcon,
  TrophyIcon,
  UsersIcon,
  type Icon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { UserMenu } from "@/components/auth/user-menu";
import { Logo } from "@/components/logo";
import { QueryProvider } from "@/components/query-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";

interface NavItem {
  href: string;
  label: string;
  icon: Icon;
  permission?: Permission;
}

const MAIN_NAV: NavItem[] = [
  { href: "/app", label: "Home", icon: HouseIcon },
  { href: "/app/courses", label: "Courses", icon: BookOpenTextIcon },
  { href: "/app/practice", label: "Practice", icon: PuzzlePieceIcon },
  { href: "/app/projects", label: "Projects", icon: FolderSimpleIcon },
  { href: "/app/leaderboard", label: "Leaderboard", icon: TrophyIcon },
];

const ADMIN_NAV: NavItem[] = [
  {
    href: "/app/admin/problems",
    label: "Problems",
    icon: ListChecksIcon,
    permission: "content:read",
  },
  {
    href: "/app/admin/courses",
    label: "Courses",
    icon: ChalkboardTeacherIcon,
    permission: "content:read",
  },
  { href: "/app/admin/users", label: "Users", icon: UsersIcon, permission: "users:read" },
  {
    href: "/app/admin/audit-log",
    label: "Audit log",
    icon: ClockCounterClockwiseIcon,
    permission: "auditLog:read",
  },
  {
    href: "/app/admin/runtime-profiles",
    label: "Runtime profiles",
    icon: GaugeIcon,
    permission: "lab:manageLimits",
  },
  {
    href: "/app/admin/integrations",
    label: "API keys",
    icon: KeyIcon,
    permission: "integrations:manage",
  },
];

// Collapsed, the rail fits the 2.5rem nav buttons plus the group padding.
const SIDEBAR_SIZE = {
  "--sidebar-width": "15.3rem",
  "--sidebar-width-icon": "3.5rem",
} as CSSProperties;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { status, role } = useAuth();
  const adminNav = ADMIN_NAV.filter((item) => !item.permission || can(role, item.permission));
  const isActive = (href: string) =>
    href === "/app" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const renderNav = (items: NavItem[]) =>
    items.map(({ href, label, icon: NavIcon }) => (
      <SidebarMenuItem key={href}>
        <SidebarMenuButton
          isActive={isActive(href)}
          tooltip={label}
          render={<Link href={href} />}
          className="h-10 gap-3 text-[0.9375rem] group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:p-2.5! [&_svg]:size-5 data-active:[&_svg]:text-sidebar-primary"
        >
          <NavIcon />
          <span>{label}</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    ));

  return (
    <QueryProvider>
      <SidebarProvider style={SIDEBAR_SIZE}>
        <Sidebar collapsible="icon">
          <SidebarHeader className="flex-row items-center gap-2">
            <Link href="/app" className="min-w-0 flex-1 px-1 group-data-[collapsible=icon]:hidden">
              <Logo />
            </Link>
            <SidebarTrigger className="size-10 text-muted-foreground group-data-[collapsible=icon]:bg-sidebar-accent group-data-[collapsible=icon]:text-sidebar-accent-foreground [&_svg]:size-5" />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu className="gap-1.5">{renderNav(MAIN_NAV)}</SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            {can(role, "admin:access") && (
              <SidebarGroup>
                <SidebarGroupLabel>Admin</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu className="gap-1.5">{renderNav(adminNav)}</SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            )}
          </SidebarContent>
          {/* Collapsed, the theme switch stacks above the account button. */}
          <SidebarFooter className="flex-row items-center gap-1 group-data-[collapsible=icon]:flex-col-reverse">
            <SidebarMenu className="min-w-0 flex-1">
              <SidebarMenuItem>
                {status === "authenticated" ? (
                  <UserMenu placement="sidebar" />
                ) : (
                  <Skeleton className="h-12 w-full rounded-xl group-data-[collapsible=icon]:size-10" />
                )}
              </SidebarMenuItem>
            </SidebarMenu>
            <ThemeToggle side="right" className="size-10 shrink-0 [&_svg]:size-5" />
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>

        <SidebarInset>
          {/* On phones the sidebar is a drawer, so something outside it has to open it. */}
          <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur-md md:hidden">
            <SidebarTrigger className="-ml-1" />
            <Link href="/app">
              <Logo />
            </Link>
          </header>
          <div className="flex-1 p-4 sm:p-6">
            {status === "authenticated" ? children : <PageSkeleton />}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </QueryProvider>
  );
}

function PageSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-32 w-full rounded-3xl" />
    </div>
  );
}
