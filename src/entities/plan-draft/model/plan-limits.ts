/**
 * 일정 **생성 전** 장바구니에 담을 수 있는 콘텐츠 수 상한 (장바구니 UI가 이 값을 강제합니다).
 *
 * **최종 결정(2026-09-13)**: `api-spec.md` 1132행 "중복 없이 1~10개"에 맞춰
 * 10으로 확정했습니다 → checklist/team-review-pending.md T-7/T-9 해결.
 *
 * 생성된 일정을 편집할 때의 일자별 상한(`MAX_CONTENTS_PER_DAY`)과는 다른 값입니다
 * → `entities/plan/model/plan-limits.ts`.
 */
export const MAX_CART_CONTENT_COUNT = 10;
