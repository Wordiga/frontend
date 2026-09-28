/**
 * 한 일정에 담을 수 있는 콘텐츠 수 상한 (장바구니 UI가 이 값을 강제합니다).
 *
 * **최종 결정(2026-09-13)**: `api-spec.md` 1132행 "중복 없이 1~10개"에 맞춰
 * 10으로 확정했습니다 → checklist/team-review-pending.md T-7/T-9 해결.
 */
export const MAX_SELECTED_CONTENT_COUNT = 10;
