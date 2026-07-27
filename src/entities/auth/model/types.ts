/**
 * Google/Kakao 공통으로 맞춘 사용자 정보.
 * 문서의 "Provider별 ID Token Claim" 표를 기준으로,
 * 백엔드가 발급하는 자체 JWT에 동일한 필드로 내려준다고 가정합니다.
 * (실제 자체 JWT 페이로드 스펙은 백엔드 개발자와 확정 필요)
 */
export interface AuthUser {
  sub: string;
  email: string;
  nickname: string;
  picture?: string;
}
