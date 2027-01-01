import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // 기본값이면 `next dev`가 업그레이드 안내를 따르라는 문단을 AGENTS.md에 넣는다. 에이전트가
    // 시키지 않은 업그레이드를 하지 않게 끈다. 끄면 그 문단도 지워진다.
    agentUpgrade: false,
  },
  turbopack: {
    rules: {
      "*.svg": {
        loaders: ["@svgr/webpack"],
        as: "*.js",
      },
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "search1.kakaocdn.net",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "image.aladin.co.kr",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "t1.daumcdn.net",
        pathname: "**",
      },
    ],
  },
};

export default nextConfig;
