import { mockDelay } from "@/shared/api/mock/mock-delay";
import {
  type MockProvider,
  readMockTokenProvider,
} from "@/shared/api/mock/mock-token";
import { tokenStorage } from "@/shared/lib/token-storage";

import type { MemberProfile } from "../model/types";

/**
 * 🔴 임시 목 데이터 — 백엔드 전체 목 모드 (docs/problem/backend-full-mock-mode.md)
 *
 * 저장된 목 토큰에서 provider를 읽어 그에 맞는 프로필을 돌려줍니다
 * (`features/auth-login/model/use-oauth.ts`가 만든 토큰).
 */
const MOCK_PROFILE: Record<MockProvider, MemberProfile> = {
  GOOGLE: {
    memberId: 1,
    email: "mock.google.user@wordiga.test",
    nickname: "구글 목 사용자",
    profileImage: null,
    provider: "GOOGLE",
  },
  KAKAO: {
    memberId: 2,
    email: "mock.kakao.user@wordiga.test",
    nickname: "카카오 목 사용자",
    profileImage: null,
    provider: "KAKAO",
  },
};

export function getMockMyProfile(): Promise<MemberProfile> {
  const provider = readMockTokenProvider(tokenStorage.get());
  return mockDelay(MOCK_PROFILE[provider]);
}
