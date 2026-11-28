import type { Metadata } from "next";
import { PracticeList } from "@/components/practice/practice-list";

export const metadata: Metadata = { title: "Puzzles" };

export default function PuzzlesPage() {
  return <PracticeList kind="puzzle" />;
}
