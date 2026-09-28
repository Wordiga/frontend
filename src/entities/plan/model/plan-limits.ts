/**
 * 일정 편집에서 **하루(일자)당** 담을 수 있는 콘텐츠 수 상한.
 *
 * `PUT /api/v1/plans/{planId}/contents`가 일자별 `contentIds` 최대 8개만 검증하고,
 * 일정 전체 총합 상한은 없습니다(백엔드 PR #51 이후, 자연 상한은 stayDays×8).
 *
 * 일정 **생성 전** 장바구니 상한(`MAX_CART_CONTENT_COUNT`)과는 다른 값입니다
 * → `entities/plan-draft/model/plan-limits.ts`.
 */
export const MAX_CONTENTS_PER_DAY = 8;
