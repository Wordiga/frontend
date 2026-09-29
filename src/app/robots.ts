import type { MetadataRoute } from "next";

import { env } from "@/shared/config/env";
import { SITE_URL } from "@/shared/config/site";

/**
 * 목 모드 배포(디자이너 검수용, docs/problem/backend-full-mock-mode.md)는
 * 실 서비스와 이름이 같아 검색엔진에 색인되면 사용자가 목 사이트를 실
 * 서비스로 착각할 수 있습니다. `robots.txt` 자체도 전체 차단해 크롤러가
 * layout.tsx의 <meta name="robots"> 렌더링을 기다리지 않고도 걸러지게 합니다.
 */
export default function robots(): MetadataRoute.Robots {
  if (env.useMockApi) {
    return {
      rules: { userAgent: "*", disallow: "/" },
    };
  }

  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("/sitemap.xml", SITE_URL).toString(),
  };
}
