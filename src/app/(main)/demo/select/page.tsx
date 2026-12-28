import type { Metadata } from "next";

import { SelectDemoView } from "@/views/select-demo-view";

export const metadata: Metadata = {
  title: "Select UI · book-habit",
};

export default function SelectDemoPage() {
  return <SelectDemoView />;
}
