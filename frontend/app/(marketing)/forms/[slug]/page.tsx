import type { Metadata } from "next";
import { PublicFormView } from "@/components/forms/public-form";
import { QueryProvider } from "@/components/query-provider";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Form",
  description: `A form from ${site.name}.`,
  robots: { index: false, follow: false },
};

export default async function FormPage({ params }: PageProps<"/forms/[slug]">) {
  const { slug } = await params;
  return (
    <div className="mx-auto w-full max-w-2xl px-4 pt-10 pb-20 sm:px-6 sm:pt-14">
      <QueryProvider>
        <PublicFormView slug={slug} />
      </QueryProvider>
    </div>
  );
}
