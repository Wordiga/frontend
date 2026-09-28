/**
 * `entities/plan-draft` 전용 교차 참조 창구(FSD `@x` 표기).
 *
 * 장바구니에 담기는 항목이 관광 콘텐츠 요약 그 자체라서, plan-draft가 이 타입을
 * 알아야 합니다. entities끼리는 원칙적으로 서로 import하지 않지만, 이 파일로
 * "누가 무엇을 가져가는지"를 한 곳에 드러내고 ESLint가 이 경로만 허용합니다.
 * 타입 외의 것을 여기에 추가하지 마세요.
 */
export type { TourismContentSummary } from "../model/types";
