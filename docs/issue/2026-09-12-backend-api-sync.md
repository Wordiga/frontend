# 🔴 백엔드 API 변경 기록 — 2026-09-07 → 2026-09-12 (backend main)

- **범위**: `backend` 저장소 `main` 브랜치, `docs/mock-api-reference.md`가 마지막으로
  갱신된 시점(4882cbb, 2026-09-06) 이후 병합된 커밋 5개
  (`d4b7ee5`, `88bbb35`, `c332a6b`, `9f75896`, `af54f21`, `4069891`, `b13850d` — 순서는
  아래 각 절 참고)
- **방법**: `backend` 저장소에서 `git diff 4882cbb..HEAD -- docs/api-spec.md` 및 각 커밋의
  실제 DTO/Controller/Service 소스 대조
- **왜 지금 정리하나**: 프론트 `refactor/plan-fields` 브랜치(PR #12)가 이 기간 변경사항을
  일부만, 그것도 정확하지 않게 반영한 채로 올라와서 — 리뷰 전에 "진짜 계약이 뭔지"부터
  확정해야 했습니다. PR 자체 검토는 [2026-09-12-pr12-review.md](2026-09-12-pr12-review.md) 참고.

> ⚠️ **같은 날(2026-09-12) 갱신**: 아래 1·3·5·7번의 `visitMonth` 형식(`YYYYMM`)이
> **몇 시간 뒤 병합된 백엔드 PR #47에서 다시 `YYYY-MM`으로 되돌아갔습니다.** 이
> 문서는 "PR #46까지의 계약이 무엇이었는지"의 기록으로 남겨두고, **`visitMonth`
> 형식의 최신 진실은 반드시
> [issue/2026-09-12-backend-pr47-review.md](2026-09-12-backend-pr47-review.md)를
> 확인하세요** — 이 문서의 `YYYYMM` 예시를 그대로 새 코드에 옮기면 깨집니다.

---

## 1. 관광 콘텐츠 목록/상세 — `visitDate` → `visitMonth` 전면 교체

- **목록** `GET /api/v1/tourism/contents`, **상세** `GET /api/v1/tourism/contents/{contentId}`
  둘 다 쿼리 파라미터가 `visitDate`(`LocalDate`, `2026-08-20`)에서
  **`visitMonth`(`String`, `YYYYMM`, 예: `202608`)** 로 바뀜
- 검증 에러 예시 필드도 `startDate` → `visitMonth`, 메시지가 "방문 월은 YYYYMM 형식이어야
  합니다"로 바뀜
- **영향**: `visitDate`를 쓰던 모든 호출부가 `visitMonth`(구분자 없는 6자리 문자열)로
  바뀌어야 함. 날짜(`2026-08-20`)를 그대로 잘라 쓰면 안 되고 `YYYYMM`으로 새로 포맷해야 함

## 2. 관광 콘텐츠 목록 — 응답 필드 변경

- **추가**: `totalCount`(전체 후보 수, `RELATED`는 `null`), `totalPages` — 번호
  페이지네이션이 이제 가능함 → `checklist/team-review-pending.md` T-5,
  `checklist/backend-pending.md` A-6 **해결됨**
- **제거**: `items[].satisfaction` — 목록에는 더 이상 만족도를 안 줌 (상세 조회에서만 제공)
- `ageGroups` 파라미터 설명이 "로그인 회원의 목록 만족도 산출"에서 "추천 입력 연령대"로
  변경 — 목록 만족도 자체가 없어졌으니 자연스러운 결과
- 추천 알고리즘 자체도 개편(가중치·정렬 방식) — 상세는 `backend/docs/tourism-recommendation-algorithm.md`
  참고, 프론트 응답 계약에는 영향 없음
- 일반 목록에서 축제(`contentTypeId=15`)가 제외되고 `type=FESTIVAL`로 별도 조회하는
  방식으로 바뀜 — 프론트가 아직 `FESTIVAL` 타입을 안 쓰므로 **당장 코드 영향 없음**,
  다만 일반 목록에 축제가 안 보이는 게 의도된 동작임을 알아둘 것

## 3. 관광 콘텐츠 상세 — `monthlyWeather` 필드가 완전히 빠지고 별도 날씨 API로 분리

- 상세 응답의 `monthlyWeather` 객체(`targetMonth`/`avgTemp`/`monthlyPrecipitation`/...)가
  **통째로 제거**됨
- 대신 신규 **공개(인증 불필요)** 엔드포인트 `GET /api/v1/weather?lDongSignguCd=&visitMonth=`
  로 분리:
  - 응답: `locationName`, `targetMonth`, `averageMinTemp`, `averageMaxTemp`,
    `averageRainyDays`, `monthlyPrecipitation`, `historicalYears`, `stationName`, `basis`
  - `avgTemp`(평균기온) 대신 **최근 3개년 일 최저·최고기온 평균**(`averageMinTemp`/
    `averageMaxTemp`)으로 개편, 강수일수(`averageRainyDays`) 추가
  - 지역 매핑/기상자료 없으면 `WEATHER_API_UNAVAILABLE`(503)
- **영향**: 프론트에 날씨 표시 UI/호출 코드가 현재 전혀 없음(그렙 결과 0건) — 새로 만들어야
  붙일 수 있는 완전히 새로운 화면 기능. 기존 코드에 깨지는 부분은 없음

## 4. 만족도(Satisfaction) — 근거 문구(`reasons`) 추가

- 상세 응답 `satisfaction`에 최상위 필드 `reasons: string[]` 추가
  (`SatisfactionDto.reasons`, `TourismSatisfactionService.reasons()`)
- 점수가 가장 높은 구성요소 최대 2개를 "{라벨} {점수}점으로 일정과 잘 맞습니다." 문장으로
  만들어 줌. **원천 데이터가 없어 중립값(imputed)인 구성요소는 후보에서 제외**되므로,
  네 구성요소가 전부 imputed면 `reasons`는 **빈 배열 `[]`** (null이 아님)
- **주의**: `docs/api-spec.md`에는 이 필드가 아직 표로 등재되지 않음(코드에는 있음) —
  또 한 번의 "문서가 코드를 못 따라가는" 사례. `stale-backend-api-doc.md` 패턴과 동일

## 5. 일정(Plan) — `startDate`/`endDate` 완전 폐지, `visitMonth`+`stayDays` 단일 체계

가장 파급力이 큰 변경. **아래 5개 응답/요청 전부**에서 `startDate`/`endDate`(`LocalDate`)가
사라지고 `visitMonth`(`String`, `YYYYMM`, 필수) + `stayDays`(`Integer` 1~3, 필수)로
교체됨:

- `POST /api/v1/plans/generate` 요청 본문 — **`startDate`/`endDate` 필드 자체가 사라짐.**
  이제 보내면 안 됨(모델에 없는 필드라 무시되긴 하겠지만, 대신 `visitMonth`/`stayDays`를
  반드시 보내야 함 — 둘 다 `@NotNull`)
- `POST /api/v1/plans/generate`, `GET /api/v1/plans/{planId}`,
  `PUT /api/v1/plans/{planId}/contents` 응답 최상위
- `GET /api/v1/plans` 목록 항목(`items[]`)
- **`days[].date`도 같이 사라짐** — 시작일이 없으니 일자별 실제 날짜를 계산할 방법이
  없어짐. `days[].dayNumber`(1, 2, 3…)만 남음

### 제목 자동 생성 규칙도 바뀜

- 이전: `{시군구} {MMdd}` (예: "아산시 0820")
- 이후: `{시군구} {yy년 MM월}` (예: "아산시 26년 08월")

### Validation 변경

- 시작일<종료일, "기간 최대 3일", `endDate - startDate + 1 == stayDays` 같은 날짜 기반
  검증이 전부 삭제되고 `visitMonth`가 실존하는 `YYYYMM`인지만 확인
- **콘텐츠 중복 배치 제한 완화**: 이전엔 "합쳐서 중복 없이 1~~10개"였는데, 이제
  **같은 콘텐츠를 같은 일정 안에서 반복 배치할 수 있음**("실제 배치 항목 수"가 1~~10개
  기준으로 바뀜 — 개수 상한 자체는 유지)

### 비용(`EstimatedBudget`) 관련

- 타입명이 `EstimatedBudget` → `EstimatedCost`로 바뀜(백엔드 내부 네이밍, 프론트가
  이 이름을 그대로 따라야 할 의무는 없음 — 필드 구조는 동일)
- `breakdown` 계산 방식이 "AI가 제공"에서 "백엔드 관광타입 비용 정책으로 계산"으로
  바뀜 — 참가 인원·숙박 객실 수를 반영해 백엔드가 직접 계산(`PlanCostPolicy` 신설)
- `days[].contents[].durationMinutes` 의미가 "체류시간(분)"에서 "AI가 정한 시작·종료
  시각의 차이(분)"로 명확화(값 자체 계산 방식이 바뀐 것은 아니고 설명이 정확해짐)
- `days[].contents[].estimatedCost` — "관광공사 원천 금액 또는 유형별 기본값에 수량을
  곱한 예상 비용"으로 구체화

## 6. AI 연동 계약 — `regional_contents` 구성 비율 명시, `monthly_weather` 제거

- AI 서버로 보내던 `monthly_weather` 필드가 **삭제**됨(항목 5의 배경 — 일정 API에서
  날짜 개념 자체가 빠졌으니 자연스러운 결과)
- `regional_contents`(보충 후보) 구성이 "숙소 2개·관광지/체험 5개·음식점 4개·카페
  4개(최대 15개)" 비율로 명시됨. 카페는 관광공사 중분류 `FD05`로 구분
- `regional_contents`는 이제 "선택 콘텐츠와 같은 시군구 우선, 부족하면 충남 전체
  보충" 정책으로 바뀜
- AI 응답에서 `saved_contents`(사용자가 고른 콘텐츠)가 누락되면 이전엔 검증 실패로
  다뤘는데, 이제 **오류 로그만 남기고 통과**시킴(프론트 영향 없음 — 백엔드 내부 처리)

## 7. 제안서(Proposal) — 요청 본문 제거, 응답 필드 개명(`previewUrl`/`downloadUrl` → `docxUrl`/`pdfUrl`), PDF 변환 추가

- `POST /api/v1/plans/{planId}/proposals` **요청 본문이 완전히 사라짐**
  (`proposalTitle`/`organizationName`/`purpose`/`additionalRequest` 전부 제거) — 이제
  본문 없이 호출. 파일명은 "일정 제목 + 제안서" 고정, 조직명은 "Wordiga" 고정
- 응답 필드 개명: `previewUrl` → `docxUrl`(DOCX 다운로드, 필수),
  **`pdfUrl` 신설**(PDF 미리보기, **PDF 변환 실패 시 `null` — nullable**).
  `downloadUrl`은 완전히 사라지고 `docxUrl`로 통합(이전엔 `previewUrl`/`downloadUrl`이
  같은 값을 가리키는 중복 필드였음)
- **일정 하나당 제안서 1개만 유지** — 다시 생성하면 기존 걸 교체(이전엔 여러 개
  누적·목록 조회 가능했음)
- **`GET /api/v1/plans/{planId}/proposals`(제안서 목록 조회) 엔드포인트 자체가
  삭제됨.** 대신 `GET /api/v1/plans/{planId}`(일정 상세) 응답에 최상위
  `proposal: { fileName, pdfUrl, docxUrl, createdAt } | null` 필드가 추가되어 그
  자리를 대신함 — 제안서가 하나뿐이니 목록 API가 필요 없어진 것
- ⚠️ `docs/checklist/team-review-pending.md` **T-10("PDF 변환 결과물이 없음")은 이
  변경으로 해결됨** — 백엔드가 `pdfUrl`을 실제로 제공하기 시작함

## 8. 인증/회원 — `memberId` 노출 제거 (프론트 영향 없음)

- Swagger·모든 요청 URL/Body에서 `memberId` 파라미터 제거, JWT `sub` 클레임으로
  단일화(Security Context 기반 소유권 검증)
- 프론트는 애초에 `memberId`를 요청에 실어 보낸 적이 없음(그렙 결과 3건 모두 `/me`
  **응답** 필드 취급 코드) — **호출부 수정 불필요**, 백엔드 내부 리팩터링

## 9. 일정 콘텐츠 썸네일 — 문서에는 없지만 코드에는 이미 있음

- `docs/api-spec.md`에는 아직 안 나오지만, 실제 `PlanDetailResponse.PlanContent`
  (`backend/src/main/java/com/wordiga/plan/dto/PlanDetailResponse.java:77`)에
  `thumbnailUrl`이 이미 존재(관광 콘텐츠 `firstImage` 스냅샷). `PlanSummaryResponse`도
  동일
- → `checklist/backend-pending.md` **A-8("일정 콘텐츠 응답에 썸네일을 줄 계획이
  있는가") 해결됨** — 이미 내려오고 있음

---

## 요약 표 — 프론트가 지금 당장 고쳐야 하는 것

| 영역                       | 무엇이 바뀌었나                                                                                                        | 프론트 조치                                                                    |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| 관광 목록/상세 쿼리        | `visitDate` → `visitMonth`(`YYYYMM`)                                                                                   | 날짜 포맷 함수 교체                                                            |
| 관광 목록 응답             | `totalCount`/`totalPages` 추가, `satisfaction` 제거                                                                    | 번호 페이지네이션 붙이기 가능(T-5 해제)                                        |
| 관광 상세 `monthlyWeather` | 제거, `/api/v1/weather`로 분리                                                                                         | 날씨 UI가 있다면 새 엔드포인트로 이전(현재 없음)                               |
| 만족도 `reasons`           | 신설(최대 2개, 빈 배열 가능)                                                                                           | 프론트 타입·컴포넌트 반영 필요(PR #12가 시도했으나 버그 있음 — 리뷰 문서 참고) |
| 일정 생성/조회             | `startDate`/`endDate` 폐지 → `visitMonth`+`stayDays`, `days[].date` 제거                                               | 요청·응답 타입, 기간 포맷터, 날짜 표시 로직 전면 수정                          |
| 제안서                     | 요청 본문 제거, `previewUrl`/`downloadUrl` → `docxUrl`/`pdfUrl`(nullable), 목록 API 삭제 → 상세 응답에 `proposal` 내장 | 제안서 조회/생성/뷰어 로직 재작성                                              |

이 표의 각 항목에 대한 실제 코드 시도(PR #12)와 그 안의 버그는
[2026-09-12-pr12-review.md](2026-09-12-pr12-review.md) 참고.
