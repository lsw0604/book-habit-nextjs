import type { Metadata } from "next";

import { MyBookTagDemoView } from "@/views/my-book-tag-demo-view";

export const metadata: Metadata = {
  title: "MyBookTag UI · book-habit",
};

export default function MyBookTagDemoPage() {
  return <MyBookTagDemoView />;
}
