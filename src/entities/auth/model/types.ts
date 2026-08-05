/**
 * 로그인한 유저 프로필. 백엔드 `GET /api/v1/me` (`MemberProfileResponse`)와 필드명을 그대로 맞춥니다.
 */
export interface MemberProfile {
  memberId: number;
  email: string;
  nickname: string;
  profileImage: string | null;
  provider: "GOOGLE" | "KAKAO";
}
