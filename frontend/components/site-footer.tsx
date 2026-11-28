import Link from "next/link";
import { Logo } from "@/components/logo";
import { COHORTS_HREF } from "@/lib/billing";
import { site } from "@/lib/site";

const LINKS = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy-policy", label: "Privacy policy" },
  { href: "/refund-policy", label: "Refunds" },
  { href: "/account-support", label: "Account support" },
  { href: "/account-support#delete-account", label: "Delete account" },
];

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <Logo />
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} {site.name}. Code anywhere, install nothing.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {/* A full page load: see COHORTS_HREF. */}
          <a
            href={COHORTS_HREF}
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Cohorts
          </a>
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
          <a
            href={`mailto:${site.supportEmail}`}
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            {site.supportEmail}
          </a>
        </nav>
      </div>
    </footer>
  );
}
