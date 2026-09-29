import type { Metadata } from "next";

import { NO_INDEX_METADATA } from "@/shared/config/site";

// OAuth 로그인 중간 경유 화면이라 검색에 노출하지 않습니다.
export const metadata: Metadata = NO_INDEX_METADATA;

export default function LoginCallbackLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
