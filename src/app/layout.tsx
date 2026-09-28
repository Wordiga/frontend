import type { Metadata } from "next";

import { QueryProvider } from "@/shared/api/query-provider";
import { env } from "@/shared/config/env";
import { Button } from "@/shared/ui/button";
import { TooltipProvider } from "@/shared/ui/tooltip";

import { AuthHydrator } from "@/entities/auth/ui/auth-hydrator";

import { LoginModal } from "@/widgets/auth-modal";
import { MainFooter } from "@/widgets/main-footer";
import { MainHeader } from "@/widgets/main-header";
import { PlanCartHydrator } from "@/widgets/plan-design";
import {
  HeaderWorkshopSearchBar,
  WorkshopSearchHydrator,
} from "@/widgets/workshop-search-bar";

import "@/shared/styles/globals.css";

export const metadata: Metadata = {
  title: "Wordiga",
  description: "충청남도 워크숍 일정을 만들어 보세요.",
  appleWebApp: {
    title: "Wordiga",
  },
  // 목 모드 배포(디자이너 검수용)는 실 서비스와 이름이 같아 구글에 잡히면
  // 검색 사용자가 목 사이트를 실 서비스로 착각할 수 있어 색인을 막습니다.
  // docs/problem/backend-full-mock-mode.md
  robots: env.useMockApi ? { index: false, follow: false } : undefined,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // 폰트는 globals.css의 @font-face("Pretendard Variable")로만 로드합니다 — 디자인 토큰이
    // 이 패밀리명을 직접 참조하므로, next/font를 함께 쓰면 같은 2MB 파일을 두 번 받습니다.
    <html lang="en" className="h-full antialiased">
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
