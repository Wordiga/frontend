/**
 * 환경 변수 접근 지점을 한 곳으로 모아둡니다.
 * process.env를 여기저기서 직접 참조하지 않도록 하여,
 * 값 검증/기본값 처리를 한 파일에서 관리합니다.
 */
export const env = {
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080",
  frontendUrl: process.env.NEXT_PUBLIC_FRONTEND_URL ?? "http://localhost:3000",
  /**
   * 카카오 지도 JavaScript 키.
   * Kakao Developers 애플리케이션의 "JavaScript 키"이며,
   * 플랫폼 > Web에 사용할 도메인(http://localhost:3000 등)을 등록해야 동작합니다.
   * 값이 비어 있으면 지도 SDK 로드를 시도하지 않습니다.
   */
  kakaoMapAppKey: process.env.NEXT_PUBLIC_KAKAO_MAP_APP_KEY ?? "",
} as const;
