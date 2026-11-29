import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // 컨테이너 배포 — Containerfile 런타임 스테이지가 .next/standalone 산출물만 복사해
  // 이미지를 최소화한다.
  output: "standalone",
  // 클릭재킹 방어(#123). components/device-preview.tsx 가 같은 출처 iframe 을
  // 쓰므로 DENY 가 아니라 SAMEORIGIN / 'self' 로 둔다.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
        ],
      },
    ];
  },
};

export default nextConfig;
