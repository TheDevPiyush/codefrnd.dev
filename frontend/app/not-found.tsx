import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
  // Override the root "index, follow" so it agrees with the noindex Next.js adds for 404s.
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start justify-center gap-6 px-4 py-24 sm:px-6">
        <p className="font-mono text-sm text-muted-foreground">404</p>
        <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">
          This page doesn&apos;t exist.
        </h1>
        <p className="text-lg text-muted-foreground">
          The link may be broken, or the page may have moved.
        </p>
        <Button size="lg" nativeButton={false} render={<Link href="/" />}>
          Back to home
        </Button>
      </main>
      <SiteFooter />
    </>
  );
}
