"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

import { useAuthStore } from "@/entities/auth/model/auth-store";

/**
 * 문서 4단계: 서버 로그아웃 API가 없으므로 클라이언트 토큰 삭제로 처리.
 * 추가로 TanStack Query 캐시도 비워서, 다음 로그인 사용자가
 * 이전 사용자의 캐시된 데이터(위시리스트 등)를 보지 않도록 합니다.
 */
export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const logout = useAuthStore((state) => state.logout);

  return () => {
    logout();
    queryClient.clear();
    // `/login` 페이지가 없어(docs/problem/login-route-missing.md) 홈으로 이동.
    // 로그아웃은 사용자가 의도한 동작이므로 로그인 모달을 강제로 띄우지는 않습니다.
    router.replace("/");
  };
}
