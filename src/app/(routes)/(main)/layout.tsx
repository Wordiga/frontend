import type { Metadata } from "next";

import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_NAME_WITH_BRAND,
  SITE_OG_IMAGE,
  SITE_OPEN_GRAPH,
  SITE_TITLE,
  SITE_URL,
} from "@/shared/config/site";

// 홈 전용 주소. 루트 레이아웃에 두면 모든 하위 페이지의 og:url이 홈으로 바뀝니다.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    ...SITE_OPEN_GRAPH,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    images: [SITE_OG_IMAGE],
  },
};

/**
 * 구글 검색 결과의 사이트명을 정할 때 쓰는 구조화 데이터(`WebSite`).
 * 구글 권장대로 홈페이지에만 둡니다. 메인 `page.tsx`는 클라이언트 컴포넌트라,
 * 홈만 감싸는 이 서버 레이아웃((main) 라우트 그룹)에서 렌더링합니다.
 * https://developers.google.com/search/docs/appearance/site-names
 */
const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  alternateName: [SITE_NAME_WITH_BRAND, "Wordiga"],
  url: new URL("/", SITE_URL).toString(),
};

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <script
        type="application/ld+json"
        // `<`를 이스케이프해 문자열 안의 `</script>`로 태그가 끊기지 않게 합니다.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {children}
    </>
  );
}
