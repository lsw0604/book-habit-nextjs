import type { Metadata } from "next";

import { ActivityCalendarDemoView } from "@/views/activity-calendar-demo-view";

export const metadata: Metadata = {
  title: "ActivityCalendar · book-habit",
};

export default function ActivityCalendarDemoPage() {
  return <ActivityCalendarDemoView />;
}
