"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { useAuthStore } from "@/entities/auth/model/auth.store";

/**
 * 문서 2단계: {FRONTEND_URL}/login/callback?token={JWT}
 * 백엔드가 리다이렉트로 넘겨주는 token 쿼리 파라미터를 꺼내
 * 저장(login) 후 홈으로 이동합니다.
 */
export default function LoginCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useAuthStore((state) => state.login);

  useEffect(() => {
    const token = searchParams.get("token");

    if (!token) {
      router.replace("/login?error=missing_token");
      return;
    }

    login(token);
    router.replace("/");
  }, [searchParams, login, router]);

  // 추후 콜백 페이지 디자인 필요
  return <p>로그인 처리 중입니다...</p>;
}
