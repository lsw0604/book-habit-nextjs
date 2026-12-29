import type { Metadata } from "next";
import "@/shared/assets/fonts/noto-sans-kr/noto-sans-kr.css";
import "./globals.css";
import { ApiProvider, AuthProvider, QueryProvider } from "./_providers";

export const metadata: Metadata = {
  title: "book-habit",
  description: "독서 습관 트래커",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="antialiased">
      <body>
        <QueryProvider>
          <ApiProvider>
            <AuthProvider>{children}</AuthProvider>
          </ApiProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
