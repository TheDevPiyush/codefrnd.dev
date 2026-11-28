"use client";

import {
  AppWindowIcon,
  CaretUpDownIcon,
  ReceiptIcon,
  SignOutIcon,
  UserCircleIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { UserAvatar } from "@/components/auth/user-avatar";
import { TierBadge } from "@/components/billing/tier-badge";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenuButton } from "@/components/ui/sidebar";

/**
 * The account menu. In the site header it opens from an avatar; at the bottom of the app sidebar
 * it is a full-width row with the name and handle.
 */
export function UserMenu({ placement = "header" }: { placement?: "header" | "sidebar" }) {
  const { profile, user, plan, signOut } = useAuth();
  const isMobile = useIsMobile();
  if (!profile) return null;

  const name = profile.displayName ?? profile.username;
  const inSidebar = placement === "sidebar";

  return (
    <DropdownMenu>
      {inSidebar ? (
        <DropdownMenuTrigger
          render={
            <SidebarMenuButton
              size="lg"
              className="h-12 group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:p-1!"
            />
          }
        >
          <UserAvatar profile={profile} />
          <span className="grid min-w-0 flex-1 leading-tight">
            <span className="truncate font-semibold">{name}</span>
            <span className="truncate text-xs text-muted-foreground">@{profile.username}</span>
          </span>
          <CaretUpDownIcon className="ml-auto text-muted-foreground" />
        </DropdownMenuTrigger>
      ) : (
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon" className="rounded-full" aria-label="Account" />
          }
        >
          <UserAvatar profile={profile} />
        </DropdownMenuTrigger>
      )}
      {/* In the phone's sidebar drawer there's no room to the right, so it opens upward. */}
      <DropdownMenuContent
        side={inSidebar && !isMobile ? "right" : inSidebar ? "top" : "bottom"}
        align="end"
        className="w-60 max-w-[calc(100vw-2rem)]"
      >
        <DropdownMenuGroup>
          {/* The sidebar trigger already shows the name. */}
          <DropdownMenuLabel className="flex flex-col gap-0.5">
            {!inSidebar && <span className="truncate text-sm text-foreground">{name}</span>}
            <span className="truncate text-sm font-semibold text-foreground">
              @{profile.username}
            </span>
            {user?.email && <span className="truncate">{user.email}</span>}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {!inSidebar && (
          <DropdownMenuItem render={<Link href="/app" />}>
            <AppWindowIcon />
            Open CodeFrnd
          </DropdownMenuItem>
        )}
        <DropdownMenuItem render={<Link href="/app/profile" />}>
          <UserCircleIcon />
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/app/purchases" />}>
          <ReceiptIcon />
          Access &amp; purchases
          <TierBadge tier={plan.tier} showFree className="ml-auto" />
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => void signOut()}>
          <SignOutIcon />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
