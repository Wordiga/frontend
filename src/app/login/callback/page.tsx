"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { LOGIN_REQUIRED_PATH } from "@/shared/config/routes";
import { loginReturnPath } from "@/shared/lib/login-return-path";

import { useAuthStore } from "@/entities/auth/model/auth-store";

/**
 * 문서 2단계: {FRONTEND_URL}/login/callback?token={JWT}
 * 백엔드가 리다이렉트로 넘겨주는 token 쿼리 파라미터를 꺼내 저장(login) 후,
 * 로그인 모달이 뜨기 직전 화면(`shared/lib/login-return-path.ts`에 저장돼 있음,
 * 없으면 홈)으로 이동합니다.
 *
 * `useSearchParams()`로 쿼리스트링(token)을 읽으므로 빌드 시 정적 프리렌더링을
 * 위해 <Suspense> 경계가 필요합니다 (docs/problem/production-build-fails.md).
 */
function LoginCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useAuthStore((state) => state.login);

  useEffect(() => {
    const token = searchParams.get("token");

    if (!token) {
      // `/login` 페이지가 없어 홈 + 로그인 모달 자동 오픈으로 대체
      // (docs/problem/login-route-missing.md)
      router.replace(LOGIN_REQUIRED_PATH);
      return;
    }

    login(token);
    router.replace(loginReturnPath.consume());
  }, [searchParams, login, router]);

  // 추후 콜백 페이지 디자인 필요
  return <p>로그인 처리 중입니다...</p>;
}

export default function LoginCallbackPage() {
  return (
    <Suspense fallback={null}>
      <LoginCallback />
    </Suspense>
  );
}
