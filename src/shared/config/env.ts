/**
 * 환경 변수 접근 지점을 한 곳으로 모아둡니다.
 * process.env를 여기저기서 직접 참조하지 않도록 하여,
 * 값 검증/기본값 처리를 한 파일에서 관리합니다.
 */
export const env = {
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080",
  /**
   * 사이트 주소(메타데이터·사이트맵의 절대 URL 기준). `??`가 아니라 `||`인 이유: CI가
   * 설정 안 된 변수를 빈 문자열로 넘기면(`--build-arg X=`) `new URL("")`에서 빌드가 깨집니다.
   */
  frontendUrl: process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:3000",
  kakaoMapAppKey: process.env.NEXT_PUBLIC_KAKAO_MAP_APP_KEY ?? "",
  /**
   * ⚠️ [임시] 백엔드 전체 목 모드 스위치 (공공데이터포털 API 장애 + QA 대응).
   *
   * `true`면 백엔드 응답이 필요한 모든 요청(로그인 포함)을 목 데이터로 처리합니다.
   * **실 API가 돌아오면 `.env`에서 해당 줄만 지우면 원래대로 돌아갑니다.**
   * → docs/problem/backend-full-mock-mode.md
   */
  useMockApi: process.env.NEXT_PUBLIC_USE_MOCK_API === "true",
} as const;
