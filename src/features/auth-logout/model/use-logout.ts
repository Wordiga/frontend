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
    router.replace("/login");
  };
}
