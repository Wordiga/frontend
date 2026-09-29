import type { Metadata } from "next";

import { NO_INDEX_METADATA } from "@/shared/config/site";

// 위시리스트 하위 화면은 로그인 사용자 전용이라 검색에 노출하지 않습니다.
export const metadata: Metadata = NO_INDEX_METADATA;

export default function WishlistLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
