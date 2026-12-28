import type { Metadata } from "next";

import { ReadingGoalDemoView } from "@/views/reading-goal-demo-view";

export const metadata: Metadata = {
  title: "ReadingGoal UI · book-habit",
};

export default function ReadingGoalDemoPage() {
  return <ReadingGoalDemoView />;
}
