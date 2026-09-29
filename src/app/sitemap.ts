import type { MetadataRoute } from "next";

import { SITE_URL } from "@/shared/config/site";

/**
 * 정적 페이지만 담은 사이트맵. API를 부르지 않습니다.
 *
 * 관광지 상세(`/contents/[contentId]`)는 넣지 않습니다 — 목록을 만들려면 백엔드 목록 API를
 * 불러야 하고, 그 뒤는 호출 한도가 부족한 관광공사(KTO) API입니다. 상세 페이지는 메인·캐러셀
 * 링크를 따라 크롤링됩니다. 넣게 되면 반드시 하루 단위 캐시와 함께 설계하세요.
 *
 * `lastModified`는 빌드마다 바뀌는 값이라 실제 수정일과 달라 넣지 않습니다.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => new URL(path, SITE_URL).toString();

  return [
    { url: url("/"), changeFrequency: "weekly", priority: 1 },
    { url: url("/policy/terms"), changeFrequency: "yearly", priority: 0.2 },
    { url: url("/policy/privacy"), changeFrequency: "yearly", priority: 0.2 },
    { url: url("/policy/cookies"), changeFrequency: "yearly", priority: 0.2 },
  ];
}
