import { env } from "@/shared/config/env";

type OAuthProvider = "google" | "kakao";

/**
 * 문서 1단계: 브라우저를 백엔드 OAuth2 엔드포인트로 직접 이동시킵니다.
 * fetch로 호출하는 API가 아니므로 TanStack Query와는 무관합니다.
 */
export const useOAuth = () => {
  const loginWith = (provider: OAuthProvider) => {
    window.location.href = `${env.apiBaseUrl}/oauth2/authorization/${provider}`;
  };

  return { loginWith };
};
