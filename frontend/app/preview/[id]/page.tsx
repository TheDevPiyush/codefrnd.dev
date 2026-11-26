import type { Metadata } from "next";
import { ProjectPreview } from "@/components/ide/project-preview";

export const metadata: Metadata = {
  title: "Preview",
  robots: { index: false, follow: false },
};

export default async function PreviewPage({ params }: PageProps<"/preview/[id]">) {
  const { id } = await params;
  return <ProjectPreview projectId={id} />;
}
