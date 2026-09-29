import type { Metadata } from "next";

import { NO_INDEX_METADATA } from "@/shared/config/site";

import { AuthGuard } from "@/entities/auth";

import { AccountOverviewSection } from "@/widgets/account-overview";

// 로그인 사용자 전용 계정 화면이라 검색에 노출하지 않습니다.
export const metadata: Metadata = { title: "마이페이지", ...NO_INDEX_METADATA };

export default function MyPage() {
  return (
    <AuthGuard>
      <AccountOverviewSection />
    </AuthGuard>
  );
}
