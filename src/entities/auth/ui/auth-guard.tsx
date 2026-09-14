"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { LOGIN_REQUIRED_PATH } from "@/shared/config/routes";
import { loginReturnPath } from "@/shared/lib/login-return-path";

import { useAuthStore } from "../model/auth-store";

/**
 * 회원 전용 페이지를 감싸는 클라이언트 가드.
 *
 * 주의: 토큰이 localStorage에 있는 한, Next.js Middleware(엣지 런타임)는
 * localStorage에 접근할 수 없어 서버 단에서 라우트를 보호할 수 없습니다.
 * 따라서 지금은 이 컴포넌트처럼 클라이언트에서 판단 후 리다이렉트하는 방식이 최선이며,
 * 문서의 보완 로드맵(P1: httpOnly Cookie 전환)이 적용되면
 * middleware.ts에서 쿠키를 읽어 서버 단 라우트 보호로 전환하는 것을 권장합니다.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (isHydrated && !isAuthenticated) {
      loginReturnPath.save(pathname);
      router.replace(LOGIN_REQUIRED_PATH);
    }
  }, [isHydrated, isAuthenticated, pathname, router]);

  if (!isHydrated || !isAuthenticated) {
    return null; // 필요 시 스켈레톤/스피너로 교체
  }

  return <>{children}</>;
}
