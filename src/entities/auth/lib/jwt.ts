/**
 * JWT payload를 디코딩만 합니다 (서명 검증 X).
 * 서명 검증은 백엔드가 매 요청마다 이미 수행하므로,
 * 프론트에서는 화면 표시용 사용자 정보를 꺼내는 용도로만 사용합니다.
 */
export function decodeJwtPayload<T>(token: string): T | null {
  try {
    const payload = token.split('.')[1];
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decoded) as T;
  } catch {
    return null;
  }
}
