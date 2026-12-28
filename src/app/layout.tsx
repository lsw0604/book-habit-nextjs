import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "@/shared/assets/fonts/noto-sans-kr/noto-sans-kr.css";
import "./globals.css";
import { ApiProvider, AuthProvider, QueryProvider } from "./_providers";

/**
 * 라틴·숫자용. Geist에는 한글 글리프가 없다.
 * 폰트 폴백은 글리프 단위로 동작하므로, 한글은 위에서 import한 Noto Sans KR이 받는다.
 */
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

/** 스트릭 일수·통계 수치용. DESIGN.md의 Stat 스케일이 이 폰트를 쓴다. */
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "book-habit",
  description: "독서 습관 트래커",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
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
