"use client";

import {
  DEFAULT_INTEGRATION_SCOPES,
  INTEGRATION_SCOPES,
  type CreatedIntegration,
  type IntegrationScope,
  type IntegrationSummary,
} from "@codefrnd/shared";
import {
  DotsThreeIcon,
  KeyIcon,
  PlusIcon,
  ProhibitIcon,
  ShieldCheckIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { CopyButton } from "@/components/practice/output-block";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch, ApiError } from "@/lib/api";
import { API_URL } from "@/lib/env";
import { timeAgo } from "@/lib/format";

const integrationsQuery = {
  queryKey: ["admin", "integrations"],
  queryFn: () => apiFetch<IntegrationSummary[]>("/admin/integrations"),
};

const SCOPES: Record<IntegrationScope, { label: string; description: string }> = {
  "content:read": {
    label: "Read",
    description: "List and read content, drafts included.",
  },
  "content:draft": {
    label: "Write drafts",
    description: "Create content and edit drafts. New content always starts as a draft.",
  },
  "content:publish": {
    label: "Publish",
    description: "Publish, archive and edit live content, without your review.",
  },
  "content:delete": {
    label: "Delete",
    description: "Delete and restore content.",
  },
};

const EXPIRY_OPTIONS = [
  { value: "never", label: "Never" },
  { value: "30", label: "In 30 days" },
  { value: "90", label: "In 90 days" },
  { value: "365", label: "In a year" },
];

type KeyState = "active" | "expired" | "revoked";

function stateOf(integration: IntegrationSummary): KeyState {
  if (integration.revokedAt) return "revoked";
  if (integration.expiresAt && new Date(integration.expiresAt) <= new Date()) return "expired";
  return "active";
}

export function IntegrationsTable() {
  const integrations = useQuery(integrationsQuery);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<IntegrationSummary | null>(null);
  const [revoking, setRevoking] = useState<IntegrationSummary | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setCreating(true)}>
          <PlusIcon />
          New key
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Key</TableHead>
              <TableHead>Permissions</TableHead>
              <TableHead className="hidden md:table-cell">Last used</TableHead>
              <TableHead className="hidden lg:table-cell">Created</TableHead>
              <TableHead>Status</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {integrations.isPending &&
              Array.from({ length: 3 }, (_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={6}>
                    <Skeleton className="h-8 w-full" />
                  </TableCell>
                </TableRow>
              ))}
            {integrations.isError && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  Couldn&apos;t load API keys.
                </TableCell>
              </TableRow>
            )}
            {integrations.data?.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center">
                  <KeyIcon className="mx-auto mb-2 size-8 text-muted-foreground" />
                  <p className="font-medium">No API keys yet</p>
                  <p className="text-sm text-muted-foreground">
                    Make one for n8n, Claude or a script to send content in as drafts.
                  </p>
                </TableCell>
              </TableRow>
            )}
            {integrations.data?.map((integration) => {
              const state = stateOf(integration);
              return (
                <TableRow key={integration.id} className={state === "active" ? "" : "opacity-60"}>
                  <TableCell>
                    <div className="font-medium">{integration.name}</div>
                    <div className="font-mono text-xs text-muted-foreground">
                      {integration.keyPrefix}…
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {integration.scopes.map((scope) => (
                        <Badge
                          key={scope}
                          variant={
                            scope === "content:publish" || scope === "content:delete"
                              ? "default"
                              : "secondary"
                          }
                        >
                          {SCOPES[scope].label}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">
                    {integration.lastUsedAt ? timeAgo(integration.lastUsedAt) : "Never"}
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground lg:table-cell">
                    {timeAgo(integration.createdAt)}
                    {integration.createdBy && ` by @${integration.createdBy.username}`}
                  </TableCell>
                  <TableCell>
                    {state === "active" ? (
                      <span className="text-sm">
                        Active
                        {integration.expiresAt && (
                          <span className="block text-xs text-muted-foreground">
                            Expires {timeAgo(integration.expiresAt)}
                          </span>
                        )}
                      </span>
                    ) : (
                      <Badge variant="outline">{state === "revoked" ? "Revoked" : "Expired"}</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {state !== "revoked" && (
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Actions for ${integration.name}`}
                            />
                          }
                        >
                          <DotsThreeIcon weight="bold" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setEditing(integration)}>
                            <ShieldCheckIcon />
                            Edit permissions
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => setRevoking(integration)}
                          >
                            <ProhibitIcon />
                            Revoke
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <CreateKeyDialog open={creating} onOpenChange={setCreating} />
      {editing && (
        <EditScopesDialog key={editing.id} integration={editing} onClose={() => setEditing(null)} />
      )}
      <RevokeDialog integration={revoking} onClose={() => setRevoking(null)} />
    </div>
  );
}

function ScopeSwitches({
  value,
  onChange,
}: {
  value: IntegrationScope[];
  onChange: (scopes: IntegrationScope[]) => void;
}) {
  return (
    <div className="divide-y rounded-xl border">
      {INTEGRATION_SCOPES.map((scope) => (
        <label key={scope} className="flex cursor-pointer items-start gap-3 p-3">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">{SCOPES[scope].label}</p>
            <p className="text-xs text-muted-foreground">{SCOPES[scope].description}</p>
          </div>
          <Switch
            checked={value.includes(scope)}
            onCheckedChange={(checked) =>
              onChange(
                INTEGRATION_SCOPES.filter((s) => (s === scope ? checked : value.includes(s))),
              )
            }
          />
        </label>
      ))}
    </div>
  );
}

function errorMessage(error: Error | null, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

function CreateKeyDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [scopes, setScopes] = useState(DEFAULT_INTEGRATION_SCOPES);
  const [expiry, setExpiry] = useState("never");

  const create = useMutation({
    mutationFn: () =>
      apiFetch<CreatedIntegration>("/admin/integrations", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          scopes,
          expiresInDays: expiry === "never" ? null : Number(expiry),
        }),
      }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: integrationsQuery.queryKey }),
  });
  const created = create.data;

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    create.mutate();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) {
          setName("");
          setScopes(DEFAULT_INTEGRATION_SCOPES);
          setExpiry("never");
          create.reset();
        }
      }}
    >
      <DialogContent className="sm:max-w-lg">
        {created ? (
          <>
            <DialogHeader>
              <DialogTitle>Copy your key</DialogTitle>
              <DialogDescription>
                {created.name} can now use the content API. Send the key as a Bearer token.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3 motion-safe:animate-in motion-safe:fade-in">
              <div className="flex items-center gap-2 rounded-xl border bg-muted/50 p-3">
                <code className="min-w-0 flex-1 font-mono text-sm break-all">{created.key}</code>
                <CopyButton text={created.key} label="API key" />
              </div>
              <p className="flex items-start gap-2 rounded-xl bg-warning/10 p-3 text-sm text-warning">
                <WarningIcon weight="fill" className="mt-0.5 size-4 shrink-0" />
                You won&apos;t see this key again. If it&apos;s lost, revoke it and make a new one.
              </p>
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">Try it</p>
                <pre className="overflow-x-auto rounded-xl bg-muted p-3 font-mono text-xs">
                  {`curl ${API_URL}/api/content/schema \\\n  -H "Authorization: Bearer ${created.keyPrefix}…"`}
                </pre>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={() => onOpenChange(false)}>Done</Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>New API key</DialogTitle>
              <DialogDescription>
                For automation that writes content: n8n, Claude or your own scripts.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={onSubmit} className="flex flex-col gap-5">
              <Field>
                <FieldLabel htmlFor="key-name">Name</FieldLabel>
                <Input
                  id="key-name"
                  value={name}
                  maxLength={60}
                  placeholder="e.g. n8n puzzle writer"
                  onChange={(e) => setName(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel>Permissions</FieldLabel>
                <ScopeSwitches value={scopes} onChange={setScopes} />
              </Field>
              <Field>
                <FieldLabel>Expires</FieldLabel>
                <Select
                  items={EXPIRY_OPTIONS}
                  value={expiry}
                  onValueChange={(next) => next && setExpiry(next)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EXPIRY_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              {create.error && (
                <FieldError>{errorMessage(create.error, "Couldn't create the key")}</FieldError>
              )}
              <DialogFooter>
                <Button
                  type="submit"
                  disabled={create.isPending || !name.trim() || scopes.length === 0}
                >
                  {create.isPending && <Spinner />}
                  Create key
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function EditScopesDialog({
  integration,
  onClose,
}: {
  integration: IntegrationSummary;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [scopes, setScopes] = useState(integration.scopes);
  const save = useMutation({
    mutationFn: () =>
      apiFetch<IntegrationSummary>(`/admin/integrations/${integration.id}`, {
        method: "PATCH",
        body: JSON.stringify({ scopes }),
      }),
    onSuccess: () => {
      toast.success("Permissions updated");
      onClose();
      void queryClient.invalidateQueries({ queryKey: integrationsQuery.queryKey });
    },
  });

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{integration.name}</DialogTitle>
          <DialogDescription>Changes apply to the key&apos;s next request.</DialogDescription>
        </DialogHeader>
        <ScopeSwitches value={scopes} onChange={setScopes} />
        {save.error && (
          <FieldError>{errorMessage(save.error, "Couldn't update the key")}</FieldError>
        )}
        <DialogFooter>
          <Button onClick={() => save.mutate()} disabled={save.isPending || scopes.length === 0}>
            {save.isPending && <Spinner />}
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RevokeDialog({
  integration,
  onClose,
}: {
  integration: IntegrationSummary | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const revoke = useMutation({
    mutationFn: (id: string) =>
      apiFetch<IntegrationSummary>(`/admin/integrations/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ revoked: true }),
      }),
    onSuccess: () => {
      toast.success("Key revoked");
      onClose();
      void queryClient.invalidateQueries({ queryKey: integrationsQuery.queryKey });
    },
    onError: (error) => toast.error(errorMessage(error, "Couldn't revoke the key")),
  });

  return (
    <AlertDialog open={integration !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Revoke &ldquo;{integration?.name}&rdquo;?</AlertDialogTitle>
          <AlertDialogDescription>
            Anything using this key stops working right away. Content it already wrote stays. This
            can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={revoke.isPending}
            onClick={() => integration && revoke.mutate(integration.id)}
          >
            Revoke key
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
