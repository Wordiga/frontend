/**
 * 로그인 모달이 뜨기 직전 화면의 경로를 잠깐 저장해뒀다가, 로그인 완료 후
 * (`/login/callback`) 그 화면으로 되돌아가기 위한 모듈.
 *
 * 실제 로그인은 백엔드 OIDC 엔드포인트로 풀 페이지 리다이렉트했다가 돌아오는
 * 흐름이라(`features/auth-login/model/use-oauth.ts`), 쿼리 파라미터가 아니라
 * 같은 탭 안에서 페이지 이동에도 살아남는 sessionStorage로 경로를 넘깁니다.
 */
const LOGIN_RETURN_PATH_KEY = "wordiga:login-return-path";

export const loginReturnPath = {
  save(path: string): void {
    if (typeof window === "undefined") return;
    window.sessionStorage.setItem(LOGIN_RETURN_PATH_KEY, path);
  },
  /** 저장된 경로를 꺼내고 지웁니다. 저장된 값이 없으면 홈("/"). */
  consume(): string {
    if (typeof window === "undefined") return "/";
    const path = window.sessionStorage.getItem(LOGIN_RETURN_PATH_KEY);
    window.sessionStorage.removeItem(LOGIN_RETURN_PATH_KEY);
    return path || "/";
  },
};
