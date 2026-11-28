import Link from "next/link";
import { AuthButton } from "@/components/auth/auth-button";
import { Logo } from "@/components/logo";
import { COHORTS_HREF, PRICING_HREF } from "@/lib/billing";
import { ThemeToggle } from "@/components/theme-toggle";

const NAV = [
  { href: "/#learn", label: "What you'll learn" },
  { href: "/#mentor", label: "Your mentor" },

  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link href="/">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
          {/* Full page loads: see PRICING_HREF. */}
          <a
            href={COHORTS_HREF}
            className="rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Cohorts
          </a>
          <a
            href={PRICING_HREF}
            className="rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Pricing
          </a>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <AuthButton />
        </div>
      </div>
    </header>
  );
}
