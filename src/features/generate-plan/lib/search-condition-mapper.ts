/**
 * 메인화면 검색바 조건 → `POST /api/v1/plans/generate` 요청 본문 변환.
 *
 * 변환 규칙은 전부 이 파일의 상단 상수·표에 모아 두었습니다. 규칙이 바뀌면
 * (팀 회의 결과 등) 아래 상수만 고치면 되고, 호출부는 건드릴 필요가 없습니다.
 * 결정 배경과 재논의가 필요한 항목: docs/checklist/team-review-pending.md
 */

import type {
  GeneratePlanRequest,
  PlanStayType,
  WorkshopSearchCondition,
} from "../model/types";

/**
 * 검색바는 "월"까지만 받는데(`2026-08`) API는 `startDate`(`YYYY-MM-DD`)를
 * 요구해서, 해당 월의 이 날짜를 시작일로 씁니다.
 *
 * **잠정 결정(2026-09-05)** — 콘텐츠 상세의 `visitDate` 규칙(해당 월 1일)과
 * 맞췄습니다. 재논의 대상: team-review-pending.md T-1.
 */
export const PLAN_START_DAY_OF_MONTH = 1;

/** 숙박 유형 → 숙박 수(박). `endDate`는 시작일 + 이 값으로 계산합니다. */
const STAY_NIGHTS_BY_TYPE: Record<PlanStayType, number> = {
  "day-trip": 0,
  "1n2d": 1,
  "2n3d": 2,
};

/**
 * 검색바 연령대 옵션 → 백엔드 연령대 코드(`10S`~`70S`).
 *
 * 값이 배열인 이유는 한 옵션이 여러 코드로 펼쳐질 수 있기 때문입니다
 * (`50s-plus` → `50S`·`60S`·`70S`). 옵션이 늘면 여기에 한 줄 추가하세요.
 * 표에 없는 값은 조용히 버리지 않고 그대로 통과시킵니다 — 새 옵션을
 * 추가하고 이 표를 갱신하지 않았을 때 400 응답으로 드러나게 하려는 의도입니다.
 *
 * **잠정 결정(2026-09-05)**: team-review-pending.md T-3.
 */
const AGE_GROUP_CODES_BY_OPTION: Record<string, string[]> = {
  "20s": ["20S"],
  "30s": ["30S"],
  "40s": ["40S"],
  "50s-plus": ["50S", "60S", "70S"],
};

/**
 * 참가 인원 상한. 검색바는 51명 이상도 입력받아 `50+`로 표기하지만(스토어에는
 * 원래 값이 그대로 남습니다), API 검증이 50명까지라 보낼 때 여기로 맞춥니다.
 *
 * **하한(10명)은 일부러 보정하지 않습니다.** 검색바는 2명까지 허용해서
 * 2~9명은 `INVALID_REQUEST`(400)가 됩니다 — 조용히 10으로 올리면 사용자가
 * 입력한 인원과 다른 일정이 생성되므로, 서버 오류로 드러나게 둡니다
 * (team-review-pending.md T-2).
 */
export const MAX_PARTICIPANT_COUNT = 50;

/** 백엔드 검증 하한. UI가 이 값을 강제하지 않아 지금은 참고용입니다. */
export const MIN_PARTICIPANT_COUNT = 10;

// MAX_SELECTED_CONTENT_COUNT는 `shared/config/plan-limits.ts`로 옮겼습니다 —
// entities/tourism-content/model/plan-cart-store.ts(entities)가 이 값을 읽어야 하는데
// entities는 features를 참조할 수 없어(FSD 레이어 규칙) 여기 둘 수 없었습니다.

/** 검색바 연령대 옵션 배열 → 백엔드 코드 배열. 중복은 제거합니다. */
export function toAgeGroupCodes(ageGroups: string[]): string[] {
  const codes = ageGroups.flatMap(
    (option) => AGE_GROUP_CODES_BY_OPTION[option] ?? [option],
  );

  return [...new Set(codes)];
}

/** `2026-08` + 3일 → `2026-08-04`. 월·연 경계를 넘어가도 안전합니다. */
function addDays(date: string, days: number): string {
  const [year, month, day] = date.split("-").map(Number);
  // 로컬 타임존에 따라 날짜가 하루씩 밀리지 않도록 UTC로만 계산합니다.
  const shifted = new Date(Date.UTC(year, month - 1, day + days));

  return shifted.toISOString().slice(0, 10);
}

/** 필수 조건(월·숙박유형·인원)이 모두 채워졌는지. */
export function hasRequiredSearchCondition(
  condition: WorkshopSearchCondition,
): boolean {
  return (
    condition.month !== null &&
    condition.stayType !== null &&
    condition.peopleCount !== null
  );
}

/**
 * 검색 조건 + 선택 콘텐츠 → 요청 본문.
 *
 * 필수 조건이 비어 있거나 선택 콘텐츠가 없으면 `null`을 돌려줍니다. 호출부에서
 * 무엇을 보여줄지(메인화면으로 되돌리기·안내 문구 등)는 화면이 정합니다.
 *
 * 보내지 않는 값:
 * - `genderRatio` — 요청 본문에 성별 필드 자체가 없습니다 (T-4)
 * - `visitMonth` — `startDate`에서 파생되는 값이라 중복해 보내지 않습니다
 *   (백엔드가 `startDate`의 월을 씁니다)
 * - `title` — 생략하면 백엔드가 `{시군구} {MMdd}`로 자동 생성합니다
 *
 * @param selectedContentIds 배열 순서가 그대로 사용자 우선순위로 전달됩니다.
 *   개수 제한(`MAX_SELECTED_CONTENT_COUNT`)은 여기서 자르지 않습니다 —
 *   선택을 임의로 버리지 않고 장바구니 UI에서 막습니다.
 */
export function toGeneratePlanRequest(
  condition: WorkshopSearchCondition,
  selectedContentIds: string[],
): GeneratePlanRequest | null {
  const { month, stayType, peopleCount, ageGroups } = condition;

  if (month === null || stayType === null || peopleCount === null) return null;
  if (selectedContentIds.length === 0) return null;

  const stayNights = STAY_NIGHTS_BY_TYPE[stayType];
  const startDate = `${month}-${String(PLAN_START_DAY_OF_MONTH).padStart(2, "0")}`;
  const ageGroupCodes = toAgeGroupCodes(ageGroups);

  return {
    startDate,
    visitMonth: month,
    endDate: addDays(startDate, stayNights),
    participantCount: Math.min(peopleCount, MAX_PARTICIPANT_COUNT),
    // 백엔드는 숙박 수(박)가 아니라 체류 일수(일)를 요구합니다 — `stayDays`
    // 필드가 `@NotNull`이라 이걸 안 보내면 항상 400
    // (docs/issue/2026-09-07-api-integration-audit.md 🔴 1번).
    stayDays: stayNights + 1,
    ...(ageGroupCodes.length > 0 ? { ageGroups: ageGroupCodes } : {}),
    selectedContentIds,
  };
}
