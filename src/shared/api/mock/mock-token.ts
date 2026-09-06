/**
 * 🔴 임시 목 모드 공용 유틸 (docs/problem/backend-full-mock-mode.md)
 *
 * 실제 OIDC 플로우 없이 로그인 버튼 클릭만으로 로그인을 끝내기 위한 가짜 토큰.
 * 아무것도 이 토큰을 디코딩하지 않습니다(실 JWT가 아님) — 어떤 provider로
 * "로그인"했는지만 문자열에 남겨서, `GET /api/v1/me` 목 응답이 같은 provider를
 * 돌려주게 합니다.
 */
export type MockProvider = "GOOGLE" | "KAKAO";

const MOCK_TOKEN_PREFIX = "mock-token";

export function createMockToken(provider: MockProvider): string {
  return `${MOCK_TOKEN_PREFIX}.${provider}.${Date.now()}`;
}

export function isMockToken(token: string | null): boolean {
  return !!token?.startsWith(`${MOCK_TOKEN_PREFIX}.`);
}

export function readMockTokenProvider(token: string | null): MockProvider {
  const provider = token?.split(".")[1];
  return provider === "KAKAO" ? "KAKAO" : "GOOGLE";
}
