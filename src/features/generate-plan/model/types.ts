/**
 * AI 일정 생성 요청 타입 (api-spec.md "7. AI 일정 생성 및 저장").
 *
 * 필드명은 백엔드 요청 본문을 그대로 따릅니다 — 임의로 이름을 바꾸지 않습니다.
 *
 * 응답 타입(`Plan*`)은 "일정생성 결과 페이지" 작업에서 `entities/plan`으로
 * 옮겼습니다 — 일정 상세·편집 화면도 같은 모양을 쓰기 때문입니다
 * (features → entities는 허용 방향).
 */
export type { PlanDetailResponse as GeneratePlanResponse } from "@/entities/plan";

// 검색 조건 타입(`WorkshopSearchCondition`, `StayType`)은 `entities/plan-draft`에 있습니다.

/** `POST /api/v1/plans/generate` 요청 본문. */
export interface GeneratePlanRequest {
  /** 생략하면 백엔드가 `{시군구} {yy년 MM월}` 형태로 자동 생성합니다. */
  title?: string;
  /**
   * `YYYY-MM`(검색바 `WorkshopSearchCondition.month`와 같은 형식이라 변환
   * 없이 그대로 보냅니다). 2026-09-10부터 `startDate`/`endDate`를 대체하는
   * 필수 필드입니다 — 09-10~12엔 구분자 없는 `YYYYMM`이었다가 같은 날 병합된
   * PR #47로 `YYYY-MM`으로 되돌아왔습니다.
   */
  visitMonth: string;
  /**
   * 체류 일수(박이 아니라 일). `1`~`3`. 백엔드 필수 필드(`@NotNull`) — 안 보내면
   * 무조건 400 (docs/issue/2026-09-07-api-integration-audit.md 🔴 1번).
   */
  stayDays: number;
  /** 10~50. */
  participantCount: number;
  /** `10S`~`70S`. */
  ageGroups?: string[];
  /**
   * 중복 없이 1~`MAX_SELECTED_CONTENT_COUNT`개(`search-condition-mapper.ts`).
   * **배열 순서가 사용자 우선순위입니다.** (백엔드 문서는 1~10개라고 적혀 있음 —
   * checklist/team-review-pending.md T-7)
   */
  selectedContentIds: string[];
}
