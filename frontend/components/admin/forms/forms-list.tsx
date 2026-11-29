"use client";

import type { AdminForm, AdminFormSummary, FormStatus } from "@codefrnd/shared";
import { CopyIcon, PlusIcon } from "@phosphor-icons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { slugify } from "@/components/admin/form-parts";
import { TONE_SOFT, type Tone } from "@/components/practice/verdict";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/billing";
import { site } from "@/lib/site";
import { useRouter } from "@/components/route-progress";

export const FORMS_KEY = ["admin", "forms"] as const;

const FORM_STATUS: Record<FormStatus, { label: string; tone: Tone }> = {
  draft: { label: "Draft", tone: "warning" },
  open: { label: "Open", tone: "success" },
  closed: { label: "Closed", tone: "muted" },
};

export function FormStatusBadge({ status }: { status: FormStatus }) {
  return <Badge className={TONE_SOFT[FORM_STATUS[status].tone]}>{FORM_STATUS[status].label}</Badge>;
}

export const formName = (form: { title: string }) => form.title || "Untitled form";

export const formUrl = (slug: string) => `${site.url}/forms/${slug}`;

export function CopyLinkButton({ slug }: { slug: string }) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Copy the form's link"
      onClick={() =>
        void navigator.clipboard.writeText(formUrl(slug)).then(
          () => toast.success("Link copied"),
          () => toast.error("Couldn't copy the link"),
        )
      }
    >
      <CopyIcon />
    </Button>
  );
}

export function FormsList() {
  const forms = useQuery({
    queryKey: FORMS_KEY,
    queryFn: () => apiFetch<AdminFormSummary[]>("/admin/forms"),
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <NewFormDialog />
      </div>
      {forms.isPending ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : forms.isError ? (
        <p className="py-10 text-center text-muted-foreground">Couldn&apos;t load forms.</p>
      ) : forms.data.length === 0 ? (
        <p className="rounded-2xl border bg-card p-10 text-center text-muted-foreground">
          No forms yet. Make one for feedback, an invitation or a cohort waitlist.
        </p>
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Form</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Responses</TableHead>
                <TableHead className="hidden md:table-cell">Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {forms.data.map((form) => (
                <TableRow key={form.id}>
                  <TableCell>
                    <Link
                      href={`/app/admin/forms/${form.id}`}
                      className="font-medium hover:underline"
                    >
                      {formName(form)}
                    </Link>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <span className="truncate">/forms/{form.slug}</span>
                      {form.status !== "draft" && <CopyLinkButton slug={form.slug} />}
                    </div>
                  </TableCell>
                  <TableCell>
                    <FormStatusBadge status={form.status} />
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/app/admin/forms/${form.id}?tab=responses`}
                      className="inline-flex items-center gap-2 hover:underline"
                    >
                      {form.submissions}
                      {form.unread > 0 && <Badge>{form.unread} new</Badge>}
                    </Link>
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">
                    {formatDate(form.updatedAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function NewFormDialog() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const create = useMutation({
    mutationFn: () =>
      apiFetch<AdminForm>("/admin/forms", {
        method: "POST",
        body: JSON.stringify({ title: title.trim(), slug }),
      }),
    onSuccess: (form) => {
      void queryClient.invalidateQueries({ queryKey: FORMS_KEY });
      router.push(`/app/admin/forms/${form.id}`);
    },
    onError: (err) =>
      toast.error(err instanceof ApiError ? err.message : "Couldn't create the form"),
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setTitle("");
          setSlug("");
          setSlugEdited(false);
        }
      }}
    >
      <DialogTrigger
        render={
          <Button>
            <PlusIcon />
            New form
          </Button>
        }
      />
      <DialogContent>
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            create.mutate();
          }}
        >
          <DialogHeader>
            <DialogTitle>New form</DialogTitle>
            <DialogDescription>
              It starts as a draft. The title is optional and shows at the top of the form; add
              questions, then open it to start taking responses.
            </DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor="form-title">Title</FieldLabel>
            <Input
              id="form-title"
              maxLength={200}
              placeholder="Cohort 3: are you in?"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!slugEdited) setSlug(slugify(e.target.value));
              }}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="form-slug">Link</FieldLabel>
            <Input
              id="form-slug"
              required
              minLength={3}
              maxLength={80}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value);
                setSlugEdited(true);
              }}
            />
            <FieldDescription className="truncate">{formUrl(slug || "…")}</FieldDescription>
          </Field>
          <DialogFooter>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending && <Spinner />}
              Create form
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
