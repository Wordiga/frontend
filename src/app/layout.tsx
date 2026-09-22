import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { QueryProvider } from "@/shared/api/query-provider";
import { env } from "@/shared/config/env";
import { cn } from "@/shared/lib/utils";
import { pretendard } from "@/shared/styles/fonts";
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

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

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
    <html
      lang="en"
      className={cn("h-full", "antialiased", pretendard.variable)}
    >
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
