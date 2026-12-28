import type { Metadata } from "next";

import { PublicTagDemoView } from "@/views/public-tag-demo-view";

export const metadata: Metadata = {
  title: "PublicTag UI · book-habit",
};

export default function PublicTagDemoPage() {
  return <PublicTagDemoView />;
}
