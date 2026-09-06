/**
 * AI 일정 생성 도메인 타입 (api-spec.md "7. AI 일정 생성 및 저장").
 *
 * 필드명은 백엔드 응답을 그대로 따릅니다 — 임의로 이름을 바꾸지 않습니다.
 *
 * 응답 타입(`Plan*`)은 "내 일정 목록·상세"(docs/todo/ai-plan-proposal-frontend.md)
 * 에서도 같은 모양으로 쓰입니다. 그 화면을 만들 때 `entities/plan`으로 옮기고
 * 이 슬라이스가 거기서 import하도록 바꾸세요 (features → entities는 허용 방향).
 * 지금은 이 화면 하나만 쓰므로 미리 엔티티를 만들지 않습니다.
 */

/** 숙박 유형. `widgets/workshop-search-bar`의 `StayType`과 같은 값입니다. */
export type PlanStayType = "day-trip" | "1n2d" | "2n3d";

/**
 * 일정 생성 요청으로 변환할 검색 조건.
 *
 * `widgets/workshop-search-bar`의 `workshop-search-store`가 들고 있는 값과
 * 같은 모양이지만, features는 widgets를 import할 수 없어(FSD 단방향) 여기서
 * 따로 선언합니다. 스토어 값을 넘기는 조립은 app 레이어에서 합니다.
 *
 * `genderRatio`는 일부러 빠져 있습니다 — 백엔드 요청 본문에 성별 필드가 없어
 * 보낼 곳이 없습니다 (checklist/team-review-pending.md T-4).
 */
export interface WorkshopSearchCondition {
  /** `YYYY-MM` (예: `2026-08`). */
  month: string | null;
  stayType: PlanStayType | null;
  peopleCount: number | null;
  /** 프론트 옵션 값 (`20s`, `50s-plus`, ...). 백엔드 코드로는 매퍼가 변환합니다. */
  ageGroups: string[];
}

/** `POST /api/v1/plans/generate` 요청 본문. */
export interface GeneratePlanRequest {
  /** 생략하면 백엔드가 `{시군구} {MMdd}` 형태로 자동 생성합니다. */
  title?: string;
  /** `YYYY-MM-DD`. */
  startDate: string;
  /** `YYYY-MM-DD`. */
  endDate: string;
  /** 10~50. */
  participantCount: number;
  /** 1~12. 생략하면 백엔드가 `startDate`의 월을 씁니다. */
  visitMonth?: number;
  /** 0~2. 생략하면 백엔드가 시작일·종료일 차이를 씁니다. */
  stayNights?: number;
  /** `10S`~`70S`. */
  ageGroups?: string[];
  /**
   * 중복 없이 1~`MAX_SELECTED_CONTENT_COUNT`개(`search-condition-mapper.ts`).
   * **배열 순서가 사용자 우선순위입니다.** (백엔드 문서는 1~10개라고 적혀 있음 —
   * checklist/team-review-pending.md T-7)
   */
  selectedContentIds: string[];
}

export interface EstimatedBudget {
  totalAmount: number | null;
  perPersonAmount: number | null;
  currency: string | null;
  /** AI 서버가 준 항목별 예상 금액. 항목명은 고정 집합이 아닙니다. */
  breakdown: Record<string, number> | null;
}

export interface PlanContent {
  /** 일자 내 순서. 1부터 중복 없이 이어집니다. */
  sequence: number;
  contentId: string;
  title: string;
  contentTypeId: string | null;
  addr1: string | null;
  /** 경도. */
  mapx: number | null;
  /** 위도. */
  mapy: number | null;
  /** `HH:mm`. */
  startTime: string | null;
  /** `HH:mm`. */
  endTime: string | null;
  durationMinutes: number | null;
  /** 이전 콘텐츠부터의 이동시간(분). 그날 첫 콘텐츠는 `null`. */
  travelTimeMinutes: number | null;
  /** 이전 콘텐츠부터의 이동거리(m). 그날 첫 콘텐츠는 `null`. */
  travelDistanceMeters: number | null;
  estimatedCost: number | null;
  /** 현재 백엔드가 AI 응답의 메모를 저장하지 않아 항상 `null`입니다. */
  memo: string | null;
}

export interface PlanDay {
  /** 1부터 중복 없이 이어집니다. */
  dayNumber: number;
  /** `YYYY-MM-DD`. */
  date: string;
  contents: PlanContent[];
}

/** `POST /api/v1/plans/generate` 응답. */
export interface GeneratePlanResponse {
  planId: number;
  /** AI 서버 일정 식별자. */
  scheduleId: number | null;
  title: string;
  startDate: string;
  endDate: string;
  participantCount: number;
  estimatedBudget: EstimatedBudget | null;
  days: PlanDay[];
  createdAt: string;
  updatedAt: string;
}
