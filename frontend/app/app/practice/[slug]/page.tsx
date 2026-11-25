import { PracticeProblem } from "@/components/practice/practice-problem";

export default async function PracticeProblemPage({ params }: PageProps<"/app/practice/[slug]">) {
  const { slug } = await params;
  return <PracticeProblem slug={slug} />;
}
