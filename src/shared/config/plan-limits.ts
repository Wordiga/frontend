/**
 * 한 일정에 담을 수 있는 콘텐츠 수 상한 (장바구니 UI가 이 값을 강제합니다).
 *
 * **잠정 결정(2026-09-06)**: 기획 지시로 25로 둡니다. `api-spec.md` 1132행은
 * "중복 없이 1~10개"라고 적혀 있어 지금 값과 맞지 않습니다 — 다른 outdated 항목과
 * 같은 패턴인지(stale-backend-api-doc.md), 백엔드 검증이 실제로 10개에서 안
 * 바뀌었는지 확인 필요 → checklist/team-review-pending.md T-7.
 *
 * `entities/tourism-content/model/plan-cart-store.ts`(entities)가 이 값을 읽어야 해서
 * `shared`에 둡니다 — 원래 `features/generate-plan/lib/search-condition-mapper.ts`에
 * 있었지만 entities는 features를 참조할 수 없습니다(FSD 레이어 규칙).
 */
export const MAX_SELECTED_CONTENT_COUNT = 25;
