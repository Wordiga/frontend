import type { Metadata } from "next";

import { QueryProvider } from "@/shared/api/query-provider";
import { env } from "@/shared/config/env";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_OPEN_GRAPH,
  SITE_TITLE,
  SITE_URL,
} from "@/shared/config/site";
import { Button } from "@/shared/ui/button";
import { TooltipProvider } from "@/shared/ui/tooltip";

import { AuthHydrator } from "@/entities/auth";
import {
  PlanCartHydrator,
  WorkshopSearchHydrator,
} from "@/entities/plan-draft";

import { LoginModal } from "@/widgets/auth-modal";
import { MainFooter } from "@/widgets/main-footer";
import { MainHeader } from "@/widgets/main-header";
import { HeaderWorkshopSearchBar } from "@/widgets/workshop-search-bar";

import "@/shared/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // 페이지가 제목을 주면 "페이지명 | 워디가", 안 주면(메인 등) 사이트 대표 제목을 씁니다.
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  keywords: [
    "워디가",
    "wordiga",
    "충남 워크숍",
    "워크숍 제안서",
    "AI 여행 플래너",
  ],
  // og:url은 여기 두지 않습니다 — 하위 페이지가 그대로 물려받아 전부 홈 주소가 되기 때문입니다.
  // 홈은 (main)/layout.tsx, 관광지 상세는 각 페이지에서 자기 주소를 넣습니다.
  openGraph: {
    ...SITE_OPEN_GRAPH,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  appleWebApp: {
    title: "Wordiga",
  },
  // 목 모드 배포(디자이너 검수용)는 실 서비스와 이름이 같아 구글에 잡히면
  // 검색 사용자가 목 사이트를 실 서비스로 착각할 수 있어 색인을 막습니다.
  // docs/problem/backend-full-mock-mode.md
  robots: env.useMockApi
    ? { index: false, follow: false }
    : { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // 폰트는 globals.css의 @font-face("Pretendard Variable")로만 로드합니다 — 디자인 토큰이
    // 이 패밀리명을 직접 참조하므로, next/font를 함께 쓰면 같은 2MB 파일을 두 번 받습니다.
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <QueryProvider>
          <AuthHydrator />
          <WorkshopSearchHydrator />
          <PlanCartHydrator />
          <TooltipProvider>
            <MainHeader
              loginTrigger={
                <LoginModal>
                  <Button variant="outline">로그인/회원가입</Button>
                </LoginModal>
              }
              searchSlot={<HeaderWorkshopSearchBar />}
            />
            {children}
            <MainFooter />
          </TooltipProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
