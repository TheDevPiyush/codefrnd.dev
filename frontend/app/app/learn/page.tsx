import type { Metadata } from "next";
import { CourseList } from "@/components/learn/course-list";

export const metadata: Metadata = { title: "Learn" };

export default function LearnPage() {
  return <CourseList />;
}
