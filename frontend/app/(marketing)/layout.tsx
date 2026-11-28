import { SiteDock } from "@/components/site-dock";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      {/* Room below the footer for the phone's bottom dock. */}
      <div aria-hidden className="h-dock md:hidden" />
      <SiteDock />
    </>
  );
}
