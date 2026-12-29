import type { Metadata } from "next";

import { HomeView } from "@/views/home-view";

export const metadata: Metadata = {
  title: "홈 · book-habit",
};

export default function HomePage() {
  return <HomeView />;
}
