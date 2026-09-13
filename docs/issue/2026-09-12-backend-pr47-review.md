# 🔴 백엔드 PR #47 검토 — `visitMonth` 형식 재변경, 프론트 커밋 영향 분석 및 수정

- **PR**: [Wordiga/backend#47](https://github.com/Wordiga/backend/pull/47) "fix: 관광 추천 다양화 및 일정 응답 보완" — `main`에 병합 완료
- **범위**: 백엔드 `main` 커밋 `930049b`(직전 상태) → `cf5f20e`(PR #47 병합 후) diff 전체
  (`73cc68f`, `ee5353c`, `d1a4a6f`, `ac40993`, `3475ca4`, `eebe4fc`, `ab6ea98`)
- **계기**: 사용자 요청으로 "현재 커밋된 목록"(refactor/plan-fields 브랜치의
  [2026-09-12-pr12-review.md](2026-09-12-pr12-review.md) 대응 커밋 3개)이 이 PR로
  영향받는지 검토
- **결론: 영향 있음 — `visitMonth` 형식이 다시 바뀌어서 직전 커밋이 곧바로 깨지는
  상태였습니다. 이 문서 작성과 동시에 같은 브랜치에서 수정 완료.**

---

## 🔴 1. `visitMonth` 형식이 `YYYYMM` → `YYYY-MM`으로 재변경 (하루 만에 두 번째 변경)

타임라인이 매우 촘촘합니다 — **전부 같은 날(2026-09-12)** 일어났습니다:

| 시점                                             | 형식                                | 근거                                                                       |
| ------------------------------------------------ | ----------------------------------- | -------------------------------------------------------------------------- |
| ~09-10 (PR #46 이전)                             | `YYYY-MM-DD`(`startDate`/`endDate`) | 원래 계약                                                                  |
| 09-10~12 (PR #46, `c332a6b`/`d4b7ee5`/`b13850d`) | `YYYYMM`(구분자 없음)               | [2026-09-12-backend-api-sync.md](2026-09-12-backend-api-sync.md)           |
| 09-12 (PR #47, 이 문서)                          | **`YYYY-MM`(구분자 있음)**          | `PlanGenerateRequest.java`: `@Pattern(regexp = "\\d{4}-(0[1-9]\|1[0-2])")` |

PR #47 본문에 명시: "`visitMonth` 소비자 계약을 `YYYY-MM`으로 통일했습니다." 영향 범위는
관광 목록·상세, 날씨, 일정 생성/목록/상세 **전부**입니다:

- `PlanGenerateRequest.visitMonth` 검증 정규식이 `\d{4}-(0[1-9]|1[0-2])`(예: `2026-08`)
- `TourismContentController.visitDate(String visitMonth)`가 `YearMonth.parse(visitMonth, ofPattern("yyyyMM"))`
  에서 **포매터 없는 `YearMonth.parse(visitMonth)`**(= ISO `YYYY-MM`)로 변경
- `WeatherController`도 동일 정규식으로 `YYYY-MM` 요구
- `PlanDetailResponse.from()`의 응답 직렬화도 `ofPattern("yyyyMM")` → `ofPattern("yyyy-MM")`로 변경
  (`git show origin/main:.../PlanDetailResponse.java`로 직접 확인)

## 🔴 2. 직전 커밋 3개가 정확히 이 형식으로 깨져 있었음 — 수정 완료

[2026-09-12-pr12-review.md](2026-09-12-pr12-review.md) 대응으로 커밋한
`e71579c`/`324d25a`/`fd90604`(`refactor/plan-fields` 브랜치)가 **당시 기준(PR #46,
`YYYYMM`)으로 정확하게 고친 코드**였는데, 몇 시간 뒤 병합된 PR #47이 형식을 다시
뒤집으면서 그 코드가 그대로 깨지는 상태가 됐습니다. 같은 실수(`split("-")` vs 구분자
없는 문자열)가 반대 방향으로 재현될 뻔했습니다. 발견 즉시 같은 브랜치에서 수정:

| 파일                                                                                                 | 문제였던 코드                                                 | 수정                                                               |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------ |
| [search-condition-mapper.ts](../../src/features/generate-plan/lib/search-condition-mapper.ts)        | `toVisitMonth()`가 하이픈을 **제거**(`"2026-08"→"202608"`)    | 변환 함수 자체를 제거 — 검색바 값이 이미 `YYYY-MM`이라 그대로 전달 |
| [format-period-label.ts](../../src/entities/plan/lib/format-period-label.ts)                         | `visitMonth.slice(0,4)`/`slice(4,6)`(구분자 없는 문자열 전제) | `visitMonth.split("-")`로 복귀                                     |
| [app/(routes)/contents/[contentId]/page.tsx](<../../src/app/(routes)/contents/[contentId]/page.tsx>) | `month.replace("-", "")`로 하이픈 제거 후 전송                | 제거 — `month` 그대로 전송                                         |
| [generate-plan-mock.ts](../../src/features/generate-plan/api/generate-plan-mock.ts)                  | 제목 생성 시 `visitMonth.slice(2,4)`/`slice(4,6)`             | `visitMonth.split("-")`로 `yy`/`mm` 추출                           |
| 각 타입 파일의 `YYYYMM` 주석 4곳                                                                     | —                                                             | `YYYY-MM`으로 정정 + 형식이 두 번 바뀐 이력 기록                   |

**검증**: `npx tsc --noEmit`·`pnpm lint` 클린 재확인. mock 모드로 브라우저에서 새 일정을
직접 생성해 `공주시 26년 10월` / `2026년 10월, 1박 2일`이 정상 출력되는 것까지 확인
(수정 전 localStorage에 남아있던 구 `YYYYMM` 형식 mock 데이터는 `202610년 NaN월`처럼
깨져 나오는 것도 직접 재현·확인 — 새 포맷 파서가 옛 데이터를 못 읽는 것이 당연한
동작이므로 그 테스트 데이터는 지웠습니다. 실제 서비스에는 영향 없음 — 로컬 mock
전용 데이터).

**교훈**: 백엔드가 같은 필드의 문자열 형식을 **하루 안에 두 번** 바꿨습니다. 다음에
`visitMonth` 관련 코드를 만지게 되면, 이 문서의 표부터 보고 **반드시 그 시점의
`backend/docs/api-spec.md`나 실제 DTO(`@Pattern` 정규식)를 재확인**하세요 — 지난
기록을 믿고 그대로 옮기면 또 깨집니다.

## 🟢 3. 이 PR로 새로 생긴/해결된 것 (프론트 코드 영향 없음, 참고용)

### `theme`/`category` 필터가 실제로 동작하기 시작함

`docs/issue/2026-09-07-api-integration-audit.md` 🔴2("테마/카테고리 필터가 응답에
아무 효과 없음")가 **해결됐습니다.** `TourismContentController`에 `theme`/`category`
쿼리 파라미터가 추가되고, `TourismContentService`의 후보 필터링에도 실제로 적용됩니다
(`PersonalizedTourismContentService`까지 포함). 프론트는 이미 이 파라미터를 보내고
있었으므로(`TourismContentListParams.theme`/`category`) **코드 변경 불필요** — 일정설계
화면 상단 탭이 이제 실제로 필터링될 것입니다.

### 관광 목록 응답에 `estimatedCost`(1인 예상 비용) 추가

`items[].estimatedCost`(Long, 필수)가 신설됐습니다. `TourismContentSummary` 타입에는
아직 반영하지 않았습니다 — 이 값을 쓰는 화면이 없어서 타입에 추가해도 당장 쓸 곳이
없습니다(`docs/tourism-content-display-fields.md` 패턴과 동일하게, 쓸 화면이 생길 때
추가). 컴파일에는 영향 없음(초과 필드는 무시됨).

### `estimatedBudget.breakdown`이 "총액"에서 "1인 금액"으로 변경

`PlanWriter.saveGenerated()`가 `cost.calculatedAmount() / participantCount`로 나눠
저장합니다(총액 아님). **화면에 breakdown을 렌더링하는 코드가 현재 없어**(그렙 결과
타입 선언 2곳뿐) 실사용 버그는 아니지만, `entities/plan/model/types.ts`의
`EstimatedBudget.breakdown` 주석과 mock(`generate-plan-mock.ts`)을 이번에 같이
1인 금액 기준으로 맞췄습니다(2번 표 참고 파일과 동일).

### 일정 콘텐츠 이동거리 — AI 누락 시 좌표 기반 직선거리로 대체, 첫 장소는 `0`

이전엔 이동거리를 AI가 안 주면 `null`이었는데, 이제 백엔드가 Haversine 공식으로 직접
계산해서 채웁니다. **첫 콘텐츠도 이제 `0`(이전엔 `null`)** — `PlanContent.travelDistanceMeters`
타입은 `number | null` 그대로라 컴파일 영향 없음. 렌더링 쪽(`plan-detail-card.tsx`류,
이번에 안 건드림)이 `null`과 `0`을 다르게 다루는 조건문이 있는지는 확인하지 않았으니,
이동거리 줄을 다음에 손볼 때 참고하세요.

### `RELATED` 빈 결과 fallback, `POPULAR`/`SEASONAL` 정렬 안정화

추천 알고리즘 내부 변경으로 응답 계약(필드 모양)에는 영향 없음. `RELATED` 타입이
매칭 결과 0건일 때 같은 시군구·카테고리로 대체 후보를 채워주기 시작해, 콘텐츠 상세
페이지 "이런 관광지는 어때요?" 섹션이 전보다 자주 채워질 것입니다.

## 🟡 4. 새로 생긴 프론트 작업 후보 (PR 본문의 "프론트 전달사항")

PR 작성자가 본문에 직접 적어둔 항목입니다. 첫 번째 항목은 실제 화면 동작에 영향이
있어 이 문서 작성과 함께 바로 구현했고, 나머지는 참고만 하면 됩니다:

- **"일정의 장소 추가 조회에는 현재 plan의 `lDongSignguCd`를 반드시 함께 전달해야
  제목의 지역과 결과 지역이 일치합니다."** — 여기서 "일정의 장소 추가"는
  `/plans/[planId]`(일정 상세) 편집 모드의 "장소 추가"/"숙소 변경" 모달
  (`PlanDetailAddContentModal`, `getTourismContentList` 호출)을 가리킵니다 — 유저가
  일정을 만든 뒤 편집하면서 장소를 더 담을 때, 검색을 그 일정이 이미 자리 잡은
  지역 주변으로 좁혀야 한다는 뜻입니다. **구현 완료(2026-09-12)**: `PlanDetailResponse`
  응답에 `lDongSignguCd` 필드가 없어서(`git show origin/main:.../PlanDetailResponse.java`
  직접 확인) 백엔드 필드를 기다릴 필요 없이, 일정의 첫 콘텐츠 `addr1`을
  `region-name.ts`의 새 `resolveRegionCode()`로 역추출해 코드를 구하고
  `PlanDetailAddContentModal`에 `lDongSignguCd` prop으로 내려 `useTourismContentList`에
  전달했습니다(`plan-detail-section.tsx`). mock 모드에서 "장소 추가" 결과가 일정
  지역으로 실제로 좁혀지는 것까지 확인 →
  [checklist/backend-pending.md](../checklist/backend-pending.md) A-10 해결 처리
- "관광지/체험 탭은 `theme=ATTRACTION_EXPERIENCE&category=EV,EX,HS` 형태로 호출" —
  이미 그렇게 구현돼 있음(`tourism-content-api.ts`가 `category` 배열을 그대로
  쿼리스트링에 spread). 추가 조치 불필요
- "장소 추가 목록의 `estimatedCost`와 plan `estimatedBudget.breakdown`은 모두 1인
  표시 금액" — 위 3번에서 이미 반영
- "제안서 생성 POST가 200이면 plan GET을 다시 호출해 제안서 URL을 갱신" — 현재
  프론트는 `useCreateProposal`의 응답을 바로 `plan.proposal`에 `setQueryData`로
  꽂아 넣는 방식이라(재요청 없이) 이미 URL이 최신 상태입니다. **재요청이 필요한
  이유가 있다면**(예: presigned URL이 생성 응답과 상세 조회 응답에서 다르게
  발급된다든가) 확인이 더 필요하지만, 지금 로직대로도 표시되는 URL 자체는
  생성 응답에서 온 것이라 문제는 없어 보입니다 — 재논의 필요 시 이 항목 참고
- "plan에 proposal이 이미 있으면 AI 제안서 생성 버튼을 비활성화" — 이미 구현됨
  (`disabled={isCreatingProposal || !!plan.proposal}`, `2026-09-12-pr12-review.md`에서
  검증 완료)

---

## 권고

- `visitMonth` 형식은 이 문서 작성 시점(PR #47) 기준 `YYYY-MM`이 최종입니다 —
  단, 하루에 두 번 바뀐 전례가 있으니 **다음에 이 필드를 만질 때는 반드시
  `backend/docs/api-spec.md`와 실제 DTO 검증 애노테이션을 재확인**하세요
- `lDongSignguCd` 항목(4번)은 프론트에서 addr1 역추출로 해결 완료 — 백엔드 확인은
  더 필요 없습니다. 다만 이 방식은 A-7(실서버 `lDongSignguCd`가 종종 `null`)과 같은
  한계(주소 문자열 매칭이라 코드값보다 정확도가 낮음)를 그대로 물려받으니, 나중에
  백엔드가 일정 응답에 `lDongSignguCd`를 직접 노출하면 그쪽으로 바꾸는 게 더 정확합니다
