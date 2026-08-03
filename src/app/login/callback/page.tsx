"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { useAuthStore } from "@/entities/auth/model/auth-store";

/**
 * 문서 2단계: {FRONTEND_URL}/login/callback?token={JWT}
 * 백엔드가 리다이렉트로 넘겨주는 token 쿼리 파라미터를 꺼내
 * 저장(login) 후 홈으로 이동합니다.
 *
 * ⚠️ 알려진 이슈: pnpm build 시 아래 에러로 프리렌더링이 실패합니다.
 *   "useSearchParams() should be wrapped in a suspense boundary at page /login/callback"
 * 원인: 이 페이지가 useSearchParams()로 쿼리스트링(token)을 읽는데, 값이 빌드 시점에는
 * 알 수 없어 Next.js가 <Suspense> 경계 없이는 정적 프리렌더링을 못 한다.
 * 지금 당장 <Suspense>로 감싸 고칠 수도 있지만, 일부러 보류 중이다: 이 페이지의 존재
 * 이유(URL 쿼리로 넘어온 JWT를 꺼내 localStorage에 저장) 자체가 CLAUDE.md의 보안
 * 로드맵 P1(httpOnly Cookie 전환)이 적용되면 사라진다 — 백엔드가 Set-Cookie로 토큰을
 * 직접 심어주게 되면 URL에 token을 노출할 필요가 없어지고, 이 페이지는 useSearchParams()
 * 없이 리다이렉트만 받는 형태로 다시 작성될 것이기 때문. 그때 이 이슈도 자연히 해소된다.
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
