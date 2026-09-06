import { createMockToken } from "@/shared/api/mock/mock-token";
import { env } from "@/shared/config/env";

type OAuthProvider = "google" | "kakao";

/**
 * 문서 1단계: 브라우저를 백엔드 OAuth2 엔드포인트로 직접 이동시킵니다.
 * fetch로 호출하는 API가 아니므로 TanStack Query와는 무관합니다.
 *
 * 🔴 [임시] 백엔드 전체 목 모드(docs/problem/backend-full-mock-mode.md)에서는
 * 백엔드로 리다이렉트할 수 없으므로(백엔드가 응답하지 않음), 가짜 토큰을 만들어
 * 실제 OIDC 콜백과 같은 경로(`/login/callback?token=`)로 바로 이동시킵니다.
 * 콜백 페이지는 목 토큰인지 몰라도 되도록 실 플로우와 동일하게 처리됩니다.
 */
export const useOAuth = () => {
  const loginWith = (provider: OAuthProvider) => {
    if (env.useMockApi) {
      const token = createMockToken(provider === "kakao" ? "KAKAO" : "GOOGLE");
      window.location.href = `/login/callback?token=${encodeURIComponent(token)}`;
      return;
    }

    window.location.href = `${env.apiBaseUrl}/oauth2/authorization/${provider}`;
  };

  return { loginWith };
};
