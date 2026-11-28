import { redirect } from "next/navigation";

// The old practice page, kept so saved links land on puzzles.
export default function PracticePage() {
  redirect("/app/puzzles");
}
