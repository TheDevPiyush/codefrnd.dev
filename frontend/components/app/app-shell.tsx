"use client";

import { can, type Permission } from "@codefrnd/shared";
import {
  BarbellIcon,
  BookOpenTextIcon,
  CaretLineLeftIcon,
  CaretLineRightIcon,
  CaretUpDownIcon,
  ChalkboardTeacherIcon,
  ClipboardTextIcon,
  ClockCounterClockwiseIcon,
  CreditCardIcon,
  FolderSimpleIcon,
  GaugeIcon,
  HouseIcon,
  KeyIcon,
  ListChecksIcon,
  PuzzlePieceIcon,
  ShieldStarIcon,
  SidebarSimpleIcon,
  TrophyIcon,
  UsersIcon,
  type Icon,
  RocketLaunchIcon,
  VideoCameraIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { UserMenu } from "@/components/auth/user-menu";
import { TIER_ICONS, TIER_TEXT } from "@/components/billing/tier-badge";
import { Logo } from "@/components/logo";
import { QueryProvider } from "@/components/query-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  useSidebar,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { COHORTS_HREF, daysLeft, formatDate, TIER_NAMES } from "@/lib/billing";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: Icon;
  permission?: Permission;
}

const MAIN_NAV: { label?: string; items: NavItem[] }[] = [
  { items: [{ href: "/app", label: "Home", icon: HouseIcon }] },
  {
    label: "Learn",
    items: [
      { href: "/app/courses", label: "Courses", icon: BookOpenTextIcon },
      { href: "/app/cohorts", label: "Live cohorts", icon: VideoCameraIcon },
    ],
  },
  {
    label: "Practice",
    items: [
      { href: "/app/puzzles", label: "Puzzles", icon: PuzzlePieceIcon },
      { href: "/app/drills", label: "Drills", icon: BarbellIcon },
    ],
  },
  { label: "Build", items: [{ href: "/app/projects", label: "Projects", icon: FolderSimpleIcon }] },
  {
    label: "Community",
    items: [{ href: "/app/leaderboard", label: "Leaderboard", icon: TrophyIcon }],
  },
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
    href: "/app/admin/plans",
    label: "Plans & payments",
    icon: CreditCardIcon,
    permission: "plans:manage",
  },
  {
    href: "/app/admin/cohorts",
    label: "Cohorts",
    icon: VideoCameraIcon,
    permission: "cohorts:manage",
  },
  {
    href: "/app/admin/forms",
    label: "Forms",
    icon: ClipboardTextIcon,
    permission: "forms:manage",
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

// Pages that are a coding session: a project's IDE, a problem, a lesson.
const SESSION_PATH = /^\/app\/(projects\/[^/]+|practice\/[^/]+|courses\/[^/]+\/[^/]+)\/?$/;
const SESSION_COLLAPSE_DELAY_MS = 600;
const PLAN_ENDING_DAYS = 7;

const CollapseForSession = createContext<() => void>(() => {});

/**
 * For a coding session (IDE, problem, lesson): tucks the app sidebar away shortly after the
 * session has loaded, for screen room. Leaving for a main page brings it back, but only if it was
 * tucked away automatically; a sidebar the learner opened or closed themselves stays that way.
 */
export function useSessionSidebar() {
  const collapse = useContext(CollapseForSession);
  useEffect(() => {
    const timer = setTimeout(collapse, SESSION_COLLAPSE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [collapse]);
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  // `auto`: closed by a session, so a main page may reopen it. `slow`: moving by itself.
  const [sidebar, setSidebar] = useState({ open: true, auto: false, slow: false });
  const collapseForSession = useCallback(
    () => setSidebar((prev) => (prev.open ? { open: false, auto: true, slow: true } : prev)),
    [],
  );
  const [seenPath, setSeenPath] = useState(pathname);
  if (pathname !== seenPath) {
    setSeenPath(pathname);
    if (sidebar.auto && !SESSION_PATH.test(pathname)) {
      setSidebar({ open: true, auto: false, slow: true });
    }
  }

  const { status, role, plan } = useAuth();
  const endingIn = plan.until ? daysLeft(plan.until) : null;
  const adminNav = can(role, "admin:access")
    ? ADMIN_NAV.filter((item) => !item.permission || can(role, item.permission))
    : [];
  const showUpgrade = status === "authenticated" && plan.tier === "free";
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
      <SidebarProvider
        style={SIDEBAR_SIZE}
        open={sidebar.open}
        onOpenChange={(open) => setSidebar({ open, auto: false, slow: false })}
        data-sidebar-motion={sidebar.slow ? "slow" : undefined}
      >
        <Sidebar collapsible="icon">
          <SidebarHeader className="flex-row items-center gap-2">
            <Link href="/" className="min-w-0 flex-1 px-1 group-data-[collapsible=icon]:hidden">
              <Logo />
            </Link>
            <SidebarToggle />
          </SidebarHeader>
          <SidebarContent className="gap-0">
            {MAIN_NAV.map((group) => (
              <SidebarGroup key={group.label ?? "main"} className="py-0.5">
                {group.label && (
                  <SidebarGroupLabel className="h-7 group-data-[collapsible=icon]:-mt-7">
                    {group.label}
                  </SidebarGroupLabel>
                )}
                <SidebarGroupContent>
                  <SidebarMenu className="gap-1">{renderNav(group.items)}</SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
            {(showUpgrade || adminNav.length > 0) && (
              <SidebarGroup className="mt-auto">
                <SidebarMenu className="gap-1.5">
                  {showUpgrade && (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        tooltip="Join a cohort"
                        render={<Link href="/app/cohorts" />}
                        className="h-10 gap-3 bg-tier-ss/10 text-[0.9375rem] font-medium text-tier-ss group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:p-2.5! hover:bg-tier-ss/15 hover:text-tier-ss [&_svg]:size-5"
                      >
                        <RocketLaunchIcon weight="fill" />
                        <span>Join a cohort</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}
                  {adminNav.length > 0 && (
                    <SidebarMenuItem>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <SidebarMenuButton
                              isActive={pathname.startsWith("/app/admin")}
                              className="h-10 gap-3 text-[0.9375rem] group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:p-2.5! [&_svg]:size-5 data-active:[&_svg]:text-sidebar-primary"
                            />
                          }
                        >
                          <ShieldStarIcon />
                          <span>Admin</span>
                          <CaretUpDownIcon className="ml-auto text-muted-foreground" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent side="right" align="end" className="w-56">
                          <DropdownMenuGroup>
                            <DropdownMenuLabel>Admin</DropdownMenuLabel>
                            {adminNav.map(({ href, label, icon: NavIcon }) => (
                              <DropdownMenuItem
                                key={href}
                                render={<Link href={href} />}
                                className={cn(isActive(href) && "bg-accent")}
                              >
                                <NavIcon />
                                {label}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuGroup>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </SidebarMenuItem>
                  )}
                </SidebarMenu>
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
            <Link href="/">
              <Logo />
            </Link>
          </header>
          <div className="flex-1 p-4 sm:p-6">
            <CollapseForSession value={collapseForSession}>
              {plan.tier !== "free" &&
                plan.until &&
                endingIn !== null &&
                endingIn <= PLAN_ENDING_DAYS &&
                !SESSION_PATH.test(pathname) && (
                  <PlanEnding tier={plan.tier} until={plan.until} days={endingIn} />
                )}
              {status === "authenticated" ? children : <PageSkeleton />}
            </CollapseForSession>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </QueryProvider>
  );
}

/** Shows the sidebar's own icon, and on hover the direction it will move. */
function SidebarToggle() {
  const { state, toggleSidebar } = useSidebar();
  const expanded = state === "expanded";
  const label = expanded ? "Collapse sidebar" : "Expand sidebar";
  const Direction = expanded ? CaretLineLeftIcon : CaretLineRightIcon;
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={label}
            aria-expanded={expanded}
            className={cn(
              "group/toggle relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl border bg-background text-muted-foreground shadow-xs transition-[color,background-color,border-color,box-shadow,transform]",
              "hover:border-ring hover:text-foreground hover:shadow-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:scale-95",
            )}
          />
        }
      >
        <SidebarSimpleIcon className="size-5 transition-[opacity,transform] duration-200 group-hover/toggle:scale-75 group-hover/toggle:opacity-0" />
        <Direction
          weight="bold"
          className="absolute size-5 scale-75 text-highlight opacity-0 transition-[opacity,transform] duration-200 group-hover/toggle:scale-100 group-hover/toggle:opacity-100"
        />
      </TooltipTrigger>
      <TooltipContent side="right" className="flex items-center gap-2">
        {label}
        <kbd className="rounded-md border border-background/20 px-1.5 font-mono text-[0.6875rem] opacity-80">
          Ctrl B
        </kbd>
      </TooltipContent>
    </Tooltip>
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

function PlanEnding({
  tier,
  until,
  days,
}: {
  tier: keyof typeof TIER_ICONS;
  until: string;
  days: number;
}) {
  const Icon = TIER_ICONS[tier];
  return (
    <div className="mx-auto mb-5 flex max-w-6xl flex-wrap items-center gap-3 rounded-2xl border bg-card px-4 py-3 text-sm">
      <Icon weight="fill" className={cn("size-5 shrink-0", TIER_TEXT[tier])} />
      <p className="min-w-0 flex-1">
        Your {TIER_NAMES[tier]} access ends {days <= 1 ? "tomorrow" : `in ${days} days`} (
        {formatDate(until)}). Your progress stays either way.
      </p>
      {/* A full page load: see COHORTS_HREF. */}
      <Button variant="outline" size="sm" nativeButton={false} render={<a href={COHORTS_HREF} />}>
        See the next cohort
      </Button>
    </div>
  );
}
