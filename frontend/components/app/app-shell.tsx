"use client";

import { can, type Permission } from "@codefrnd/shared";
import {
  ClockCounterClockwiseIcon,
  FolderSimpleIcon,
  GaugeIcon,
  HouseIcon,
  UsersIcon,
  type Icon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { UserMenu } from "@/components/auth/user-menu";
import { QueryProvider } from "@/components/query-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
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
import { site } from "@/lib/site";

interface NavItem {
  href: string;
  label: string;
  icon: Icon;
  permission?: Permission;
}

const MAIN_NAV: NavItem[] = [
  { href: "/app", label: "Home", icon: HouseIcon },
  { href: "/app/projects", label: "Projects", icon: FolderSimpleIcon },
];

const ADMIN_NAV: NavItem[] = [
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
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { status, role } = useAuth();
  const adminNav = ADMIN_NAV.filter((item) => !item.permission || can(role, item.permission));
  const isActive = (href: string) =>
    href === "/app" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  const current = [...MAIN_NAV, ...ADMIN_NAV].find((item) => isActive(item.href));

  const renderNav = (items: NavItem[]) =>
    items.map(({ href, label, icon: NavIcon }) => (
      <SidebarMenuItem key={href}>
        <SidebarMenuButton isActive={isActive(href)} tooltip={label} render={<Link href={href} />}>
          <NavIcon />
          <span>{label}</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    ));

  return (
    <QueryProvider>
      <SidebarProvider>
        <Sidebar collapsible="icon">
          <SidebarHeader>
            <Link
              href="/app"
              className="flex h-10 items-center px-2 font-heading text-lg font-bold tracking-tight group-data-[collapsible=icon]:hidden"
            >
              {site.name}
            </Link>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>{renderNav(MAIN_NAV)}</SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            {can(role, "admin:access") && (
              <SidebarGroup>
                <SidebarGroupLabel>Admin</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>{renderNav(adminNav)}</SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            )}
          </SidebarContent>
          <SidebarRail />
        </Sidebar>

        <SidebarInset>
          <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur-md">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="h-5" />
            <span className="font-heading font-semibold">{current?.label ?? site.name}</span>
            <div className="ml-auto flex items-center gap-2">
              <ThemeToggle />
              {status === "authenticated" ? (
                <UserMenu />
              ) : (
                <Skeleton className="size-8 rounded-full" />
              )}
            </div>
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
