/**
 * `/login` 페이지가 없어(docs/problem/login-route-missing.md), 로그인이
 * 필요한 상황(401 처리·AuthGuard·콜백 실패)에서는 전부 홈으로 보내고
 * `LOGIN_QUERY_PARAM` 쿼리를 감지해 로그인 모달을 자동으로 엽니다.
 */
export const LOGIN_QUERY_PARAM = "login";
export const LOGIN_REQUIRED_PATH = `/?${LOGIN_QUERY_PARAM}=1`;
