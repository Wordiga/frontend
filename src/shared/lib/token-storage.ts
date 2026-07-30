/**
 * 토큰 저장소를 추상화한 모듈.
 *
 * 지금은 localStorage를 사용하지만, 문서의 보완 로드맵(P1: httpOnly Cookie 전환)이
 * 적용되면 이 파일만 교체하면 됩니다. 즉, 다른 코드(entities/auth, shared/api 등)는
 * "토큰을 어떻게 저장하는지"를 몰라도 되도록 이 모듈 뒤로 숨깁니다.
 *
 * httpOnly Cookie로 전환 시:
 *  - get()은 더 이상 필요 없어짐 (브라우저가 자동으로 쿠키를 전송)
 *  - set()/remove()도 대부분 no-op이 되고, 실제 처리는 백엔드가 Set-Cookie로 수행
 *  - shared/api/instance.ts 에서 Authorization 헤더를 수동으로 붙이는 코드도 제거 가능
 */
const TOKEN_KEY = "token";

export const tokenStorage = {
  get(): string | null {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(TOKEN_KEY);
  },
  set(token: string): void {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(TOKEN_KEY, token);
  },
  remove(): void {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(TOKEN_KEY);
  },
};
