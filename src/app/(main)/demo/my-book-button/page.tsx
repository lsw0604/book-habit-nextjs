import type { Metadata } from "next";

import { MyBookButtonDemoView } from "@/views/my-book-button-demo-view";

export const metadata: Metadata = {
  title: "MyBook UI · book-habit",
};

export default function MyBookButtonDemoPage() {
  return <MyBookButtonDemoView />;
}
