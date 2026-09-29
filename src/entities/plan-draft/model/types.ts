export type StayType = "day-trip" | "1n2d" | "2n3d";

export type GenderRatio = "male" | "female" | "even";

/**
 * 일정 생성 요청으로 변환할 검색 조건 — `workshop-search-store`가 들고 있는 값 중
 * 백엔드로 보내는 부분입니다.
 *
 * `genderRatio`는 일부러 빠져 있습니다 — 백엔드 요청 본문에 성별 필드가 없어
 * 보낼 곳이 없습니다 (checklist/team-review-pending.md T-4).
 */
export interface WorkshopSearchCondition {
  /** `YYYY-MM` (예: `2026-08`). */
  month: string | null;
  stayType: StayType | null;
  peopleCount: number | null;
  /** 프론트 옵션 값 (`20s`, `50s-plus`, ...). 백엔드 코드로는 매퍼가 변환합니다. */
  ageGroups: string[];
}
