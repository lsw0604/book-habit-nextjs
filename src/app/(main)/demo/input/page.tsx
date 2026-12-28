import type { Metadata } from "next";

import { InputDemoView } from "@/views/input-demo-view";

export const metadata: Metadata = {
  title: "Input UI · book-habit",
};

export default function InputDemoPage() {
  return <InputDemoView />;
}
