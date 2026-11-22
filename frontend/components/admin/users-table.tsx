"use client";

import { can, ROLES, type AdminUser, type Page, type Role } from "@codefrnd/shared";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { runtimeProfilesQuery } from "@/components/admin/runtime-profiles-table";
import { useAuth } from "@/components/auth/auth-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch, ApiError } from "@/lib/api";

const ROLE_FILTERS = [
  { value: "ALL", label: "All roles" },
  ...ROLES.map((r) => ({ value: r, label: r })),
];
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
const DEFAULT_PROFILE = "default";

export function UsersTable() {
  const { role: myRole, profile: me } = useAuth();
  const canManageRoles = can(myRole, "users:manageRoles");
  const canManageLimits = can(myRole, "lab:manageLimits");
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const users = useInfiniteQuery({
    queryKey: ["admin", "users", query, roleFilter],
    initialPageParam: "",
    queryFn: ({ pageParam }) => {
      const params = new URLSearchParams();
      if (query) params.set("query", query);
      if (roleFilter !== "ALL") params.set("role", roleFilter);
      if (pageParam) params.set("cursor", pageParam);
      return apiFetch<Page<AdminUser>>(`/admin/users?${params}`);
    },
    getNextPageParam: (last) => last.nextCursor,
  });

  const changeRole = useMutation({
    mutationFn: ({ id, role }: { id: string; role: Role }) =>
      apiFetch<void>(`/admin/users/${id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      }),
    onSuccess: (_data, { role }) => {
      toast.success(`Role changed to ${role}`);
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Couldn't change role"),
  });

  const profiles = useQuery({ ...runtimeProfilesQuery, enabled: canManageLimits });
  const defaultProfileName = profiles.data?.find((p) => p.isDefault)?.name ?? "Default";
  const profileItems = [
    { value: DEFAULT_PROFILE, label: `${defaultProfileName} (default)` },
    ...(profiles.data ?? [])
      .filter((p) => !p.isDefault)
      .map((p) => ({ value: p.id, label: p.name })),
  ];

  const changeProfile = useMutation({
    mutationFn: ({ id, profileId }: { id: string; profileId: string | null }) =>
      apiFetch<void>(`/admin/users/${id}/runtime-profile`, {
        method: "PATCH",
        body: JSON.stringify({ profileId }),
      }),
    onSuccess: () => {
      toast.success("Runtime profile updated");
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (err) =>
      toast.error(err instanceof ApiError ? err.message : "Couldn't change runtime profile"),
  });

  const rows = users.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              canManageRoles ? "Search username, name or email" : "Search username or name"
            }
            className="pl-9"
          />
        </div>
        <Select
          items={ROLE_FILTERS}
          value={roleFilter}
          onValueChange={(v) => setRoleFilter(v ?? "ALL")}
        >
          <SelectTrigger className="sm:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLE_FILTERS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-hidden rounded-2xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              {canManageRoles && <TableHead>Email</TableHead>}
              <TableHead>Role</TableHead>
              {canManageLimits && <TableHead>Runtime</TableHead>}
              <TableHead className="hidden md:table-cell">Joined</TableHead>
              <TableHead className="hidden lg:table-cell">Last sign-in</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.isPending &&
              Array.from({ length: 5 }, (_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={6}>
                    <Skeleton className="h-8 w-full" />
                  </TableCell>
                </TableRow>
              ))}
            {users.isError && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  Couldn&apos;t load users.
                </TableCell>
              </TableRow>
            )}
            {users.isSuccess && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  No users found.
                </TableCell>
              </TableRow>
            )}
            {rows.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="size-8">
                      {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
                      <AvatarFallback>{user.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="truncate font-medium">
                        {user.displayName ?? user.username}
                      </div>
                      <div className="truncate text-xs text-muted-foreground">@{user.username}</div>
                    </div>
                  </div>
                </TableCell>
                {canManageRoles && (
                  <TableCell className="text-muted-foreground">{user.email ?? "–"}</TableCell>
                )}
                <TableCell>
                  {canManageRoles && user.id !== me?.id ? (
                    <Select
                      items={ROLES.map((r) => ({ value: r, label: r }))}
                      value={user.role}
                      onValueChange={(role) => {
                        if (role && role !== user.role) changeRole.mutate({ id: user.id, role });
                      }}
                    >
                      <SelectTrigger size="sm" className="w-28">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ROLES.map((r) => (
                          <SelectItem key={r} value={r}>
                            {r}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Badge variant={user.role === "USER" ? "outline" : "secondary"}>
                      {user.role}
                    </Badge>
                  )}
                </TableCell>
                {canManageLimits && (
                  <TableCell>
                    <Select
                      items={profileItems}
                      value={user.runtimeProfileId ?? DEFAULT_PROFILE}
                      onValueChange={(value) => {
                        const profileId = value === DEFAULT_PROFILE ? null : value;
                        if (value && profileId !== user.runtimeProfileId) {
                          changeProfile.mutate({ id: user.id, profileId });
                        }
                      }}
                    >
                      <SelectTrigger size="sm" className="w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {profileItems.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                )}
                <TableCell className="hidden text-muted-foreground md:table-cell">
                  {dateFormat.format(new Date(user.createdAt))}
                </TableCell>
                <TableCell className="hidden text-muted-foreground lg:table-cell">
                  {user.lastSignInAt ? dateFormat.format(new Date(user.lastSignInAt)) : "–"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {users.hasNextPage && (
        <Button
          variant="outline"
          onClick={() => void users.fetchNextPage()}
          disabled={users.isFetchingNextPage}
        >
          {users.isFetchingNextPage ? "Loading…" : "Load more"}
        </Button>
      )}
    </div>
  );
}
