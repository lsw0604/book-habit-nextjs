import type { Metadata } from "next";

import { LibraryView } from "@/views/library-view";

export const metadata: Metadata = {
  title: "나의 서재",
};

export default function LibraryPage() {
  return <LibraryView />;
}
