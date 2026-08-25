/**
 * 환경 변수 접근 지점을 한 곳으로 모아둡니다.
 * process.env를 여기저기서 직접 참조하지 않도록 하여,
 * 값 검증/기본값 처리를 한 파일에서 관리합니다.
 */
export const env = {
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080",
  frontendUrl: process.env.NEXT_PUBLIC_FRONTEND_URL ?? "http://localhost:3000",
  kakaoMapAppKey: process.env.NEXT_PUBLIC_KAKAO_MAP_APP_KEY ?? "",
} as const;
