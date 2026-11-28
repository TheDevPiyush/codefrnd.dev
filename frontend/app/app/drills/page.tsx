import type { Metadata } from "next";
import { PracticeList } from "@/components/practice/practice-list";

export const metadata: Metadata = { title: "Drills" };

export default function DrillsPage() {
  return <PracticeList kind="drill" />;
}
