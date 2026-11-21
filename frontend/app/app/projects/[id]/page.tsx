import { Ide } from "@/components/ide/ide";

export default async function ProjectPage({ params }: PageProps<"/app/projects/[id]">) {
  const { id } = await params;
  return <Ide projectId={id} />;
}
