import type { Metadata } from "next";

import { ReadingLogDemoView } from "@/views/reading-log-demo-view";

export const metadata: Metadata = {
  title: "ReadingLog Timeline · book-habit",
};

export default function ReadingLogDemoPage() {
  return <ReadingLogDemoView />;
}
