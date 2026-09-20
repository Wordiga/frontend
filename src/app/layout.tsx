import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { QueryProvider } from "@/shared/api/query-provider";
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
