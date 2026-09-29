# 체크리스트 해결 항목 모음 (2026-09-29 정리)

`checklist/` 세 파일에 취소선으로 남아 있던 **해결·결정 완료 항목**을 원문 그대로 옮겨 온 기록입니다.
README 규칙("확인·결정을 받았다 → checklist에서 해당 줄을 지운다")대로 체크리스트에서는 뺐고,
원인·결정 근거를 다시 찾을 일이 있을 때만 여기서 보면 됩니다. 항목 번호는 원래 번호 그대로입니다.

2026-09-29 코드 대조로 추가 확인한 것 (원문의 "고칠 곳"·"할 일"이 이미 끝난 것):

- A-8: `PlanContent.thumbnailUrl` 타입·카드 썸네일 반영 완료 (`entities/plan/model/types.ts`)
- T-1: `search-condition-mapper.ts`가 `visitMonth`만 보내고 `startDate` 계산은 제거됨 (백엔드 형식도 `YYYY-MM`)
- T-5: `/plan` 목록이 `totalPages`로 번호 페이지네이션을 그림 (`plan-design-content-list.tsx`)
- T-10: `Proposal.pdfUrl`이 `string | null`로 반영됨
- A-12의 **남은 한 가지**(api-spec.md `PUT /contents` 응답 표에 `cost` 누락)는 체크리스트 A-12로 남겨 뒀습니다

---

## 백엔드 확인·대기 항목 (checklist/backend-pending.md)

### ~~A-1. `categoryName`은 정식 응답 필드인가?~~ — 해결됨 (2026-09-05)

`api-spec.md` a71e639(2026-09-02) 갱신으로 `items[].categoryName`이 정식 응답 필드로 등재됐습니다.
`TourismContentSummary.categoryName`의 `?`를 제거했습니다 (여전히 nullable이라 `??` 라벨 대체 로직은 유지).

- **관련 코드**: [types.ts](../../src/entities/tourism-content/model/types.ts)

### ~~A-3. `tourism-content-api.md`를 폐기해도 되는가?~~ — 프론트 쪽은 해결됨 (2026-09-13)

`api-spec.md`와 내용이 어긋나 있습니다 → [problem/stale-backend-api-doc.md](../problem/stale-backend-api-doc.md)

유일하게 옮겨야 했던 내용(`contentTypeId` → 한글 라벨 표)은 이미
`entities/tourism-content/model/types.ts`의 `CONTENT_TYPE_LABEL`로 이전 완료된
상태라, 프론트 쪽에서는 더 이상 이 문서를 참조할 필요가 없습니다. 실제
`tourism-content-api.md` 파일은 `backend` 레포에 있어 삭제 여부는 백엔드
담당자가 정할 일입니다(이 레포 작업 범위 아님).

### ~~A-4. `type=PERSONALIZED`에서 `isWished`가 항상 `false`인 버그~~ — 해결됨 (2026-09-21 확인, 백엔드 커밋 `9315847`)

`TourismContentService.getContentList()`의 `PERSONALIZED` 분기가 이제 `POPULAR`/`SEASONAL`과
같은 `enrichMemberData()`로 감싸져 `wishRepository` 조회 결과로 `isWished`를 채웁니다
(2026-09-18 커밋 `9315847` "fix: 개인화 추천 위시 여부 반영"). 자세한 내용은
[problem/personalized-iswished-backend-bug.md](2026-09-21-personalized-iswished-backend-bug.md).

프론트 위젯들(`plan-design-detail-modal.tsx`·`plan-design-recommend-section.tsx`·
`plan-design-content-list.tsx`)은 애초에 `content.isWished`를 타입별 분기 없이 그대로
렌더링하고 있어 **위젯 코드 변경은 불필요**했습니다. 실제로 손 댄 곳은 버그를 그대로
재현하던 mock뿐입니다 — `tourism-content-mock.ts`의 `getMockTourismContentList()`가
`PERSONALIZED`일 때 `isWished`를 강제로 `false`로 덮어쓰던 분기를 제거해 다른 타입과
동일하게 계산하도록 맞췄습니다. `entities/tourism-content/model/types.ts`의
`TourismListType` 주석도 해결 상태로 갱신.

### ~~A-5. 콘텐츠 상세 조회(`GET /api/v1/tourism/contents/{contentId}`) 응답에 `isWished`를 줄 계획이 있는가?~~ — 해결됨 (2026-09-14)

목록 API처럼 로그인 상태로 조회하면 상세 API도 `isWished`를 내려주도록 백엔드가 수정했습니다.
프론트도 이 호출에서 뺐던 `auth: false`를 제거해 토큰을 같이 보내도록 맞췄습니다 — 비로그인
조회는 여전히 200이 오되 `isWished`가 `undefined`입니다.

- **관련 코드**: [tourism-content-api.ts](../../src/entities/tourism-content/api/tourism-content-api.ts), [tourism-content-detail-header.tsx](../../src/widgets/tourism-content-detail/ui/tourism-content-detail-header.tsx)

### ~~A-6. 관광 콘텐츠 목록 응답에 총 개수를 추가해 줄 수 있는가?~~ — 해결됨 (2026-09-12)

`GET /api/v1/tourism/contents` 응답에 `totalCount`(전체 후보 수, `RELATED`는 `null`)와
`totalPages`가 추가됐습니다 →
[issue/2026-09-12-backend-api-sync.md](../issue/2026-09-12-backend-api-sync.md) 2번,
[team-review-pending.md](../checklist/team-review-pending.md) T-5. 번호 페이지네이션 구현 가능.

### ~~A-8. 일정 콘텐츠(`PlanContent`) 응답에 썸네일 이미지를 줄 계획이 있는가?~~ — 해결됨 (2026-09-12)

백엔드 `PlanDetailResponse.PlanContent`(`backend/src/main/java/com/wordiga/plan/dto/PlanDetailResponse.java:77`)에
`thumbnailUrl`이 이미 추가되어 내려오고 있습니다(콘텐츠 `firstImage` 스냅샷,
`PlanSummaryResponse`도 동일). `api-spec.md`에는 아직 등재되지 않은 코드 전용 필드라
직접 소스로 확인했습니다 →
[issue/2026-09-12-backend-api-sync.md](../issue/2026-09-12-backend-api-sync.md) 9번.

- **할 일**: `entities/plan/model/types.ts`의 `PlanContent`에 `thumbnailUrl: string | null`
  추가, `plan-detail-card.tsx`의 아이콘 placeholder를 실제 이미지로 교체 — PR #12가
  시도했으나 다른 파일 3곳(`generate-plan-mock.ts`, `use-plan-edit.ts`,
  `plan-mock.ts`)에 반영이 빠져 타입체크가 깨짐
  ([issue/2026-09-12-pr12-review.md](../issue/2026-09-12-pr12-review.md) 🔴1)

### ~~A-9. 일정 카드의 실내 여부·우천시 추천~~ — PR #54로 API 생김, 프론트 반영 완료 (2026-09-21, 아래 C-1)

**2026-09-21 갱신**: 백엔드 PR #54(`0663ad0`)로 `GET /api/v1/plans/{planId}/rain-alternatives`가
생겼습니다(콘텐츠별 `isOutdoor` + 근처 실내 대체 후보 최대 3개). 아래 "제외 범위"
전제는 더 이상 유효하지 않고, **기획 지시(어느 후보를 카드에 보여줄지·클릭 동작)만
받으면 구현 가능**한 상태입니다 → [plan-detail-handoff.md](../plan-detail-handoff.md) §12.
아래는 작성 당시 기록.

일정생성 결과 화면 Figma 카드(node-id=1649-15711 등)에는 "우천시 추천 ⓘ {대체 콘텐츠명}"
서브 콘텐츠 줄이 있지만, `PlanContent`(api-spec.md 7·9·11)에 실내 여부·대체 추천 콘텐츠
필드가 없습니다. **작업 지시서(`일정생성 페이지 작업.txt` 22행)에 "구현 시 무시하고 docs에는
기록"이라고 이미 명시돼 있어 팀 확인 대기 항목이 아니라 알려진 제외 범위입니다** — 나중에
백엔드가 필드를 추가하면 카드에 서브 콘텐츠 줄을 붙이면 됩니다.

### ~~A-10. "장소 추가" 조회에 필요한 `lDongSignguCd`를 일정 응답이 안 줌~~ — 프론트에서 addr1 역추출로 해결 (2026-09-12)

백엔드 PR #47 본문에 "장소 추가 조회에는 현재 plan의 `lDongSignguCd`를 반드시 함께
전달해야 제목의 지역과 결과 지역이 일치합니다"라는 프론트 가이드가 있었는데,
`PlanDetailResponse`/`PlanSummaryResponse` 응답 어디에도 `lDongSignguCd` 필드가
없습니다(`backend/src/main/java/com/wordiga/plan/dto/PlanDetailResponse.java` 확인,
api-spec.md에도 없음) — 백엔드에 새 필드를 요청할 필요 없이, 이미 있는
`region-name.ts`의 addr1 역추출 패턴(A-7 대응책과 동일)을 코드 반환 버전으로
확장해 해결했습니다.

- **가리키는 화면**: `/plans/[planId]` 편집 모드의 "장소 추가"/"숙소 변경" 모달
  (`PlanDetailAddContentModal`) — 유저가 생성해둔 일정에 장소를 더 담을 때 쓰는
  검색으로, 일정과 무관한 전국 결과가 섞여 나오는 문제였습니다
- **해결**: `entities/tourism-content/lib/region-name.ts`에 `resolveRegionCode()`
  신설(`resolveRegionName()`과 매칭 로직 공유, 이름 대신 코드 반환).
  `plan-detail-section.tsx`가 일정의 첫 콘텐츠 `addr1`으로 이 함수를 호출해
  시군구 코드를 구하고, `PlanDetailAddContentModal`의 새 `lDongSignguCd` prop으로
  전달 → `useTourismContentList({ lDongSignguCd, ... })`에 그대로 실림
- **검증**: mock 모드에서 "공주시 26년 10월" 일정의 "장소 추가"를 열어보니 결과가
  전부 "공주시 ..." 콘텐츠로 좁혀지는 것을 직접 확인(수정 전엔 충남 전역 결과가
  섞여 나왔음)
- **관련**: [issue/2026-09-12-backend-pr47-review.md](../issue/2026-09-12-backend-pr47-review.md) 4번

### ~~A-11. `GET /api/v1/weather`의 관측소 매핑(`ASOS_STATION_BY_SIGUNGU_CODE`)이 실제 법정동코드와 다름 — 군(郡) 지역은 매핑 자체가 없음~~ — 해결된 것으로 보임 (2026-09-18)

`GET /api/v1/weather`(2026-09-14, 아직 프론트에 연결 안 됨) **mock**을 준비하며
`MonthlyWeatherService.ASOS_STATION_BY_SIGUNGU_CODE`(`backend/src/main/java/com/wordiga/
tourism/service/MonthlyWeatherService.java:27`)의 키 값을, 프론트 mock 전용 카탈로그
`shared/api/mock/tourism-catalog.ts`의 `SIGUNGU_LIST`와 대조하다가 발견했습니다.
**주의: `SIGUNGU_LIST`는 mock 모드(`NEXT_PUBLIC_USE_MOCK_API=true`)에서만 쓰이는
프론트 전용 하드코딩입니다.** 실제 연동 시 프론트는 `GET /api/v1/tourism/contents/
sigungu`를 호출해 백엔드 응답을 그대로 쓸 뿐 코드를 하드코딩하지 않으므로
(`entities/tourism-content/api/tourism-content-api.ts`), 이 항목은 **백엔드의
`ASOS_STATION_BY_SIGUNGU_CODE` 자체가 실제 법정동코드와 맞는지**를 확인해 달라는
요청입니다.

TourAPI 할당량과 무관하게 확인 가능한 **행정안전부 공개 법정동코드**(공공데이터포털·
code.go.kr, 웹 검색으로 개별 대조)와 백엔드 자체 테스트 데이터
(`TourismResponseMappingUnitTest`가 `"lDongSignguCd":"200"` ↔ `"아산시"`를,
`WishServiceUnitTest`/`TourismContentSnapshotServiceUnitTest`가 실존 장소 "현충사"
(아산시 소재)를 `sigunguCode("200")`과 짝지어 검증)로 교차 확인한 결과는 다음과 같습니다:

| 지역          | 실제 법정동코드 | `ASOS_STATION_BY_SIGUNGU_CODE`의 해당 코드·주석                                                |
| ------------- | --------------: | ---------------------------------------------------------------------------------------------- |
| 천안시        |       44**130** | 맵에 없음("310"에 "천안시"로 잘못 기재)                                                        |
| 천안시 동남구 |       44**131** | "131" ✅ 유일하게 일치                                                                         |
| 천안시 서북구 |       44**133** | "133" ✅ 유일하게 일치                                                                         |
| 공주시        |       44**150** | 맵에 없음("110"에 "공주시"로 잘못 기재)                                                        |
| 보령시        |       44**180** | 맵에 없음("200"에 "보령시"로 잘못 기재)                                                        |
| 아산시        |       44**200** | 맵에 없음("250"에 "아산시"로 잘못 기재)                                                        |
| 서산시        |       44**210** | 맵에 없음("180"/"270"/"350"/"380"에 "서산" 인접으로만 등장)                                    |
| 논산시        |       44**230** | 맵에 없음("150"에 "논산시"로 잘못 기재)                                                        |
| 계룡시        |       44**250** | 맵에 없음("360"에 "계룡시"로 잘못 기재)                                                        |
| 당진시        |       44**270** | 맵에 없음("180"·"380"에 "당진시"로 중복 오기재)                                                |
| **금산군**    |       44**710** | **맵에 아예 없음**("120"에 "금산군"으로 잘못 기재)                                             |
| **부여군**    |       44**760** | **맵에 아예 없음**("210"에 "부여군"으로 잘못 기재)                                             |
| **서천군**    |       44**770** | **맵에 아예 없음**("230"에 "서천군"으로 잘못 기재)                                             |
| **청양군**    |       44**790** | **맵에 아예 없음**("330"에 "청양군"으로 잘못 기재)                                             |
| **홍성군**    |       44**800** | **맵에 아예 없음**("350"에 "홍성군"으로 잘못 기재)                                             |
| **예산군**    |       44**810** | **맵에 아예 없음**("270"에 "예산군"으로 잘못 기재)                                             |
| **태안군**    |       44**825** | **맵에 아예 없음**("340"에 "태안군"으로 잘못 기재, "370"은 충남이 아닌 "세종시"로 기재돼 있음) |

즉 실제 `lDongSignguCd`가 위 "실제 법정동코드" 열 그대로 내려온다면(관광공사
`ldongCode2`가 정부 표준을 그대로 따른다는 전제 — 이 전제 자체는 TourAPI 할당량이
복구돼야 직접 확인 가능), `ASOS_STATION_BY_SIGUNGU_CODE`는 **군(郡) 지역 7곳과 시(市)
지역 8곳 전부 매칭에 실패**하고 `천안시 동남구·서북구(131/133) 2곳만` 정상 동작합니다
— `estimate()`가 `null`을 돌려줘 `WeatherController`가 매번 503
(`"지역의 날씨를 조회할 수 없습니다."`)을 던지게 됩니다.

- **막힌 것**: 날짜상 아직 이 API를 부르는 화면이 없어 지금 당장 장애로 드러나진
  않지만, 화면을 연결하는 순간 거의 모든 지역에서 503이 날 것으로 예상됩니다
- **확인 방법**: TourAPI 할당량이 복구되면 `GET /api/v1/tourism/contents/sigungu`
  실응답의 `code` 값이 위 표의 "실제 법정동코드" 열과 일치하는지 먼저 확인 →
  일치하면 `ASOS_STATION_BY_SIGUNGU_CODE`의 키를 표 기준으로 교체
- **프론트 mock 대응(2026-09-14 완료)**: `tourism-catalog.ts`의 `SIGUNGU_LIST`도
  원래 군 7곳에 실제 코드가 아닌 가짜 순번(310~430)을 쓰고 있어서 함께 바로잡았습니다
  (710/760/770/790/800/810/825). 시(市) 8곳은 원래도 실제 코드와 일치해 그대로
  뒀습니다. `weather-mock.ts`의 관측소 매핑도 새 코드로 맞췄습니다. **이건 mock
  전용 수정이며, 실제 연동 경로(프론트)는 애초에 코드를 하드코딩하지 않으므로
  영향이 없습니다** — 고쳐야 할 실제 대상은 위 백엔드 `ASOS_STATION_BY_SIGUNGU_CODE`
  뿐입니다.
- **출처**: 공공데이터포털 국토교통부 법정동코드(`data.go.kr/data/15123287`),
  행정표준코드관리시스템(`code.go.kr/stdcode/regCodeL.do`), 백엔드 자체 테스트
  (`TourismResponseMappingUnitTest`·`WishServiceUnitTest`·
  `TourismContentSnapshotServiceUnitTest`) — 위 표의 각 코드는 웹 검색 + 코드베이스
  교차 대조 완료(2026-09-14)
- **2026-09-18 재확인**: `/plans/[planId]` 지도에 날씨 배지를 연결하며
  `backend/src/main/java/com/wordiga/tourism/service/MonthlyWeatherService.java`의
  `STATION_BY_SIGUNGU_CODE`를 다시 직접 읽어보니, 위 표의 "실제 법정동코드" 17개
  (시 8곳 130/131/133/150/180/200/210/230/250/270 + 군 7곳
  710/760/770/790/800/810/825)가 전부 정상 매핑돼 있었습니다(작성 당시와 달리
  군 지역도 전부 맵에 있음, 이름도 실제 관측소와 일치). 이 항목 작성 이후 백엔드가
  이미 고친 것으로 보입니다 — 실 API로 전환할 때 실제로 503 없이 전 지역이 되는지
  한 번 더 확인 권장 (`docs/mock-api-reference.md`의 weather 절에도 같은 메모 남김).

### ~~A-12. 일정 콘텐츠 카드의 예상 금액을 1인 단가로 보여주기로 결정 — `PlanContent`에 1인 단가 필드 필요~~ — 해결됨 (2026-09-16, 백엔드 커밋 `b670886`/`7a7495a5`)

**백엔드 구현 완료**: `PlanContent`(`GET/PATCH /plans/{planId}`·`POST /plans/generate`·
`PUT /plans/{planId}/contents` 네 응답 공통)와 `GET /api/v1/tourism/contents`(장소추가/숙소변경
모달 목록) 응답에 구조화된 `cost` 객체가 추가됐습니다 — `cost.perPersonShare`가 요청했던 1인
단가. 기존 `estimatedCost`(총액)는 호환용으로 그대로 유지. 편집 완료(`PUT .../contents`)도
같이 고쳐져서, 기존 콘텐츠는 비용을 보존하고 새로 담은 콘텐츠는 AI 재계산을 기다리지 않고
즉시 기본값이 채워집니다(`estimatedBudget`도 같이 재계산). 프론트 반영 작업은 별도 진행.

**⚠️ 문서 갱신 요청 시 빠뜨리지 말 것**: `api-spec.md`의 `PUT /plans/{planId}/contents` 응답
표엔 아직 `cost` 필드가 안 적혀 있습니다(`POST /plans/generate`·목록 API 쪽만 갱신됨) — 코드는
세 응답이 같은 `Content.from()`을 공유해서 실제로는 내려오는데, 문서만 누락된 상태입니다.
백엔드 문서는 우리 권한이 아니라 직접 고치지 않고, **다음에 이 페이지 관련해서 백엔드에
수정 요청을 보낼 때 이 문서 갭도 같이 언급**하기로 함(사용자 지시, 2026-09-17).

<details>
<summary>기존 요청 내용(참고용, 접어둠)</summary>

**결정(2026-09-14)**: Figma 목업 기준 콘텐츠 카드는 1인 예상금액을 보여줘야 합니다. 현재
`PlanContent.estimatedCost`(`GET/PATCH /plans/{planId}`·`POST /plans/generate`·
`PUT /plans/{planId}/contents` 네 응답 공통, [types.ts:24-48](../../src/entities/plan/model/types.ts))는
**총액**(유형별 단가 × 참가인원, 숙박은 객실 수)만 내려와 1인 금액을 보여줄 수 없습니다.

- **총액 → 1인 단가 역산 불가**: 숙박은 참가인원이 아니라 객실 수(2인 1실 기준)로 곱한
  총액이라, 참가인원으로 나누면 숙박류는 틀린 값이 나옵니다
  (`PlanCostPolicy` 추정 로직 — mock 쪽 재현은
  [tourism-catalog.ts:615-628](../../src/shared/api/mock/tourism-catalog.ts) `estimateMockContentCost` 참고).
- **편집 중 콘텐츠 추가 시에도 못 받음**: "장소 추가" 모달은 `GET /api/v1/tourism/contents`
  (1인 단가 있음, `TourismContentSummary.estimatedCost`)를 쓰지만, 담는 순간의 이 값을
  저장할 자리가 없습니다 — "편집 완료" 시 보내는 `PUT .../contents` 요청 바디는
  `{days: [{dayNumber, contentIds}]}`뿐이고 `PlanContent` 타입에도 1인 단가 필드가 없어
  저장 후 재조회하면 사라집니다([use-plan-edit.ts](../../src/widgets/plan-detail/model/use-plan-edit.ts)
  의 `toPlaceholderContent`가 지금은 `estimatedCost`를 그냥 `null`로 버림).

**요청할 것**:

1. `PlanContent`에 1인 단가 필드 추가 — 기존 `estimatedCost`(총액)는 그대로 두고 병기하는
   방향 제안(`EstimatedBudget.totalAmount`/`perPersonAmount`와 같은 패턴,
   [types.ts:12-22](../../src/entities/plan/model/types.ts)에 이미 선례 있음). 숙박은
   참가인원이 아니라 객실 수 기준이라 별도 계산 필요.
2. 이 필드가 **AI 재계산을 기다리지 않고 `PUT /plans/{planId}/contents` 응답에서 즉시
   채워지는지 확인** — 비용 계산은 `contentId`+`participantCount`만 있으면 되는 결정적
   (deterministic) 로직이라, 동선을 다시 짜야 알 수 있는 시간·이동정보(AI 의존)와는
   성격이 다를 가능성이 높습니다. (참고: 기존 총액 `estimatedCost`도 편집 직후 `null`로
   오는데, 이게 정말 AI 의존이라 그런 건지 재확인 필요 — 지금 mock
   [plan-mock.ts](../../src/entities/plan/api/plan-mock.ts)의 `putMockPlanContents`는
   시간 정보와 비용을 구분 없이 통째로 `null` 처리하고 있어 실제 백엔드 동작과 다를 수
   있습니다.)

- **막힌 것**: 백엔드 응답 확인 전까지 콘텐츠 카드는 총액(또는 값 모름 "-")만 표시 가능.
  편집 중 새로 담은 콘텐츠는 여전히 비용을 전혀 보여줄 수 없음.
- **관련 코드**: [types.ts](../../src/entities/plan/model/types.ts) (`PlanContent`,
  `EstimatedBudget`), [format-content-cost.ts](../../src/shared/lib/format-content-cost.ts),
  [use-plan-edit.ts](../../src/widgets/plan-detail/model/use-plan-edit.ts) (`toPlaceholderContent`),
  [plan-mock.ts](../../src/entities/plan/api/plan-mock.ts) (`putMockPlanContents`)

</details>

### ~~A-13. 내 일정 목록(`GET /api/v1/plans`) 응답에 총 개수(`totalCount`)를 추가해 줄 수 있는가?~~ — 해결됨 (2026-09-18 반영, 2026-09-21 문서 정정)

백엔드 `PlanListResponse`에 `totalCount`(long)가 추가돼 있고, 프론트도 `ba655b4`(2026-09-18
"메인헤더 일정개수 추가")에서 `PlanListResponse.totalCount` 타입 추가 + 헤더 "내 일정" 옆
개수 표시까지 끝냈습니다(`2dbb3c9`에서 hover 드롭다운 구조로 재정리). 아래는 요청 당시 기록.

`PlanListResponse`([types.ts:107-112](../../src/entities/plan/model/types.ts))에는
`items`/`page`/`size`/`hasNext`만 있고 총 개수 필드가 없습니다(A-6과 같은 상황이었던
관광 콘텐츠 목록은 이미 `totalCount`/`totalPages`를 받도록 해결됨).

- **막힌 것**: 기획 지시로 헤더 "내 일정" 버튼에 로그인 시 보유 일정 개수를
  `내 일정 (3)`처럼 괄호로 표시해야 하는데, `items.length`는 현재 페이지 분량(기본
  20~최대 50)일 뿐 총 개수가 아니라 부정확합니다. `totalCount`가 올 때까지 개수 표시
  자체를 보류합니다(2026-09-15, 사용자 확인) — `main-header.tsx`의 "내 일정" 버튼은
  로그인 여부에 따른 `disabled`만 우선 반영했습니다.
- **배포되면**: `entities/plan/model/types.ts`의 `PlanListResponse`에
  `totalCount: number` 추가, `widgets/main-header/ui/main-header.tsx`에서
  `usePlanList()`(또는 개수 전용 경량 조회)로 얻은 값을 "내 일정" 라벨에
  `` `내 일정 (${totalCount})` `` 형태로 병기.

### ~~A-15. `PUT /plans/{planId}/contents`가 이전 콘텐츠(predecessor)가 바뀐 경우에도 `travelTimeMinutes`/`travelDistanceMeters`를 그대로 보존해서 내려줌~~ — 해결됨 (백엔드 PR #51, 커밋 `53051ce`)

`PlanService.updateContents()`가 이제 콘텐츠별로 새 이전 콘텐츠(제출된 `contentIds`
배열 기준 바로 앞 요소)와 예전 이전 콘텐츠(`ExistingContent.previousContentId()`)를
비교해서, 둘이 다르면 `PlanContent.clearTravel()`로 `travelTimeMinutes`/
`travelDistanceMeters`만 `null`로 초기화합니다(다른 필드는 `copyDetailsFrom`으로 그대로
보존). 요청했던 내용 그대로 구현됨.

- **막혔던 것**: 뷰 모드의 콘텐츠 카드 사이 이동시간 pill(`PlanDetailTimeCard`)이
  순서변경·삭제 후에도 계속 (틀린 값으로) 표시되던 문제 — 이제 실 API로도 해소됨.
- **현재 프론트 동작**: mock([plan-mock.ts](../../src/entities/plan/api/plan-mock.ts)의
  `putMockPlanContents`, `buildPredecessorQueues`)이 이미 같은 규칙을 재현하고
  있었고, 백엔드가 그 규칙을 그대로 따라와 mock과 실 API 동작이 일치합니다.
- **관련 코드**: [plan-detail-day-list.tsx](../../src/widgets/plan-detail/ui/plan-detail-day-list.tsx)
  (이동시간 pill 렌더링), [plan-mock.ts](../../src/entities/plan/api/plan-mock.ts)

### ~~C-1. `GET /plans/{planId}/rain-alternatives` — 우천 대체 장소 (A-9 후속)~~ — 반영 완료 (2026-09-21)

`entities/plan/api/plan-api.ts`에 `getRainAlternatives`(+ mock `getMockRainAlternatives`,
`plan-mock.ts`), `plan-queries.ts`에 `useRainAlternatives`, `plan-detail-card.tsx`에
"우천시 추천" 서브 콘텐츠 줄(Figma node-id=2008-19390)을 추가했습니다.
`plan-detail-section.tsx`가 `items[]`를 `sourceContentId → alternatives[0]` 맵으로
바꿔 뷰 모드 `PlanDetailDayList`에만 내려줍니다(편집 모드는 `PlanDetailEditCard`를
쓰므로 이 prop 자체가 없어 자연히 안 보임 — 별도 방어 불필요).

**기획 확인(2026-09-21, AskUserQuestion)**:

1. 백엔드가 대체 후보를 최대 3개 주지만 **최상위 후보(`alternatives[0]`) 1개만 표시**
   — Figma 목업엔 콘텐츠명 1개만 있어 그대로 따름.
2. **줄 전체 클릭 불가, 정보 표시만** — 상세 모달 연결 없음.
3. 실외(또는 판정불가) 콘텐츠인데 `alternatives`가 빈 배열이면 **줄 자체를 숨김**
   (안내 문구 없음) — `plan-detail-section.tsx`가 빈 배열을 맵에서 아예 제외.

**임의로 정한 것(문구·mock, 목업엔 없음)**:

- ⓘ 아이콘 hover 툴팁 문구 "비 오는 날에도 가기 좋은 실내 대체 장소예요" —
  Figma 정적 캔버스로는 실제 문구 확인 불가(`plan-detail-map-weather-badge.tsx`와
  같은 `InfoIcon`+`Tooltip` 패턴 재사용). 디자인팀 확정 문구가 오면 교체.
- mock(`getMockRainAlternatives`)은 실 백엔드의 지오코딩·성격 유사도 랭킹을 그대로
  재현하지 않고 단순화 — 관광지/축제/레포츠(12/15/28)만 원본, 같은 `lDongSignguCd`의
  문화시설(14)만 후보, 좌표 기준 직선거리순 최대 3개. `stayDays`/`satisfactionScore`
  때와 같은 선례(단순화를 코드 주석에 명시, 실 API 연동 시 재확인 권장).

### ~~C-2. 목록 API `stayDays` 파라미터(1~3)~~ — 프론트 반영 완료 (2026-09-21)

`TourismContentListParams`에 `stayDays?: number` 추가. 검색바 `stayType` →
`stayDays`(체류 일수) 변환 규칙을 `search-condition-mapper.ts`의 `toStayDays()`로
export해 한 곳에만 두고, `plan-design-section.tsx`(`/plan` 숙소 탭)·
`plan-detail-add-content-modal.tsx`(숙소 변경, 호출부가 `plan.stayDays`를 그대로
prop으로 전달)에서 재사용합니다. 숙소 탭이 아닌 다른 탭·추천 구획은 보내지 않습니다
(체류일수 만족도는 숙박에만 의미 있음). mock은 `stayDays` 파라미터를 받되 점수 계산에
반영하지 않습니다(정적 시드 데이터라 실제로 달라질 값이 없음) — 실 API 연동 시
`satisfaction.totalScore`와 목록 값이 일치하는지 재확인 권장.

- **관련 코드**: [search-condition-mapper.ts](../../src/features/generate-plan/lib/search-condition-mapper.ts)
  (`toStayDays`), [plan-design-section.tsx](../../src/widgets/plan-design/ui/plan-design-section.tsx),
  [plan-detail-add-content-modal.tsx](../../src/widgets/plan-detail/ui/plan-detail-add-content-modal.tsx),
  [plan-detail-section.tsx](../../src/widgets/plan-detail/ui/plan-detail-section.tsx)

### ~~C-3. 목록 `items[].satisfactionScore`(nullable)~~ — 반영 완료 (2026-09-21)

`TourismContentSummary.satisfactionScore: number | null` 추가(mock은
`satisfaction?.totalScore ?? null`로 동일하게 채움). **적합도 표시 소스 통일 — 사용자
확인(2026-09-21): `recommendationScore`는 백엔드가 목록 정렬에 내부적으로 쓰는 값일
뿐 화면 표시용이 아님.** 장소추가 row(`plan-detail-add-content-row.tsx`)가 쓰던
`recommendationScore`를 `satisfaction.totalScore`로 바꿔 `/plan` 카드(`FitScore`)와
소스를 통일했습니다(둘 다 `content.satisfaction` 존재 여부로 렌더 여부를 판단).
새로 추가한 `satisfactionScore` 필드는 `satisfaction.totalScore`와 같은 값이라 아직
소비하는 화면은 없습니다.

- **관련 코드**: [types.ts](../../src/entities/tourism-content/model/types.ts),
  [tourism-catalog.ts](../../src/shared/api/mock/tourism-catalog.ts),
  [plan-design-content-list.tsx](../../src/widgets/plan-design/ui/plan-design-content-list.tsx),
  [plan-detail-add-content-row.tsx](../../src/widgets/plan-detail/ui/plan-detail-add-content-row.tsx)

### ~~C-4. 캠핑(`AC05`) 서버 전면 제외 — 프론트 클라이언트 필터 정리~~ — 반영 완료 (2026-09-21)

**먼저 확인 결과(사용자, 2026-09-21)**: 실 API `GET /tourism/contents?contentTypeId=32`로
직접 확인해보니 캠핑은 애초에 숙박(`32`)이 아니라 레포츠(`28`)로 분류돼 있어 이
조회에 섞여 나오지 않습니다 — PR #54의 서버 전면 제외 여부와 무관하게 원래도 안
오던 것이었습니다. (혹시 예외적으로 섞여 오는 경우가 있어도 감수하기로 확인함.)

- `plan-detail-helpers.ts`의 `CAMPING_CATEGORY_CODE`와
  `plan-detail-add-content-modal.tsx`의 클라이언트 필터(숙소 변경 목록에서
  `category.code !== "AC05"` 거르던 것)를 제거
- mock 카테고리(`shared/api/mock/tourism-catalog.ts`의 `MOCK_THEME_CATEGORY_GROUPS`
  LODGING)에서도 `AC05`를 빼 실 API와 같은 결과가 나오도록 맞춤(이전엔 숙박(32)
  카테고리 후보 폴백에 `AC05`가 섞여 있어 mock 숙소 목록에만 가짜로 캠핑이 나왔음)
- mock 모드로 `/plan` 숙소 탭 카테고리 칩(전체/호텔/콘도미니엄/펜션·민박/모텔/호스텔)에서
  "캠핑" 칩이 사라진 것 확인
- **관련 코드**: [plan-detail-helpers.ts](../../src/widgets/plan-detail/model/plan-detail-helpers.ts),
  [plan-detail-add-content-modal.tsx](../../src/widgets/plan-detail/ui/plan-detail-add-content-modal.tsx),
  [tourism-catalog.ts](../../src/shared/api/mock/tourism-catalog.ts)

### ~~B-1. `GET /api/v1/wishes` 신설 (전체 위시 반환)~~ — 불필요해짐 (2026-08-24)

마이페이지 위시리스트가 **시 폴더 → 폴더 내부 콘텐츠** 구조로 확정돼, 기존 `GET /api/v1/wishes` + `GET /api/v1/wishes/{folderName}`만으로 구현 가능합니다. 신규 엔드포인트 요청 철회. 화면 구현 완료(2026-08-25) → `/wishlist`, `/wishlist/[folderName]`

(경로 정정 2026-08-24, 수정 완료 2026-08-25 → [done/2026-08-25-wish-folder-api-path-mismatch.md](../done/2026-08-25-wish-folder-api-path-mismatch.md))

### ~~B-3. `categoryName` 공식화 (위 A-1)~~ — 해결됨 (2026-09-05)

## 기획·디자인 확인 항목 (checklist/planning-design-pending.md)

### ~~B-1. 검색바 입력값 → API 파라미터 매핑 규칙~~ — 결정 완료 (2026-09-05)

`POST /api/v1/plans/generate` 요청 본문으로의 변환 규칙이 모두 정해졌고,
[features/generate-plan/lib/search-condition-mapper.ts](../../src/features/generate-plan/lib/search-condition-mapper.ts)에
구현했습니다.

| 프론트 스토어                 | API 파라미터              | 결정                                                     |
| ----------------------------- | ------------------------- | -------------------------------------------------------- |
| ~~`month` (`2026-08`)~~       | ~~`visitDate`~~           | **해당 월 1일** (2026-08-24, 콘텐츠 상세에 이미 적용)    |
| `month` + `stayType`          | `startDate`~`endDate`     | 시작일 = **해당 월 1일**, 종료일 = 시작일 + 숙박수 (T-1) |
| `ageGroups` (`50s-plus`)      | `ageGroups` (`10S`~`70S`) | `50s-plus` → **`50S`,`60S`,`70S`** (T-3)                 |
| `genderRatio`                 | —                         | **보내지 않음** — 요청 본문에 성별 필드가 없음 (T-4)     |
| `peopleCount` (UI 최대 `50+`) | `participantCount`        | 50 초과는 **50으로 전송**, 표기는 `50+` 유지 (T-2)       |

**전부 잠정 결정이라 팀 회의 안건으로 올려둡니다** → [team-review-pending.md](../checklist/team-review-pending.md)

### ~~B-10. 계정 관리(회원탈퇴) 화면 기획·디자인~~ — 해결됨 (2026-09-22, `23fe86b` "계정 정보(마이페이지) 화면 추가")

`/mypage`(`widgets/account-overview`)가 생기고 `account-withdraw-button.tsx`가 `use-withdraw-account.ts`를 거쳐 `useDeleteAccount`를 씁니다. 아래는 보류 당시 기록.

`DELETE /api/v1/me`(회원탈퇴, api-spec.md 17) API는 준비됐지만(`features/delete-account`) 이걸 노출할 화면이 없어 실제 탈퇴 버튼은 아직 어디에도 붙이지 않았습니다. 로그아웃은 [main-header.tsx](../../src/widgets/main-header/ui/main-header.tsx)에 바로 연결했지만(별도 UI 결정이 필요 없는 단순 동작), 탈퇴는 확인 절차가 있어야 하는 화면이라 보류합니다.

- **정해야 할 것**: 계정 관리가 별도 페이지인지 헤더 드롭다운인지, 탈퇴 확인 UX(모달/재입력 등)
- **관련 코드**: [use-delete-account.ts](../../src/features/delete-account/model/use-delete-account.ts) — 화면이 정해지면 이 훅을 가져다 붙이기만 하면 됩니다

### ~~B-11. 적합도 그라데이션 색 토큰이 없습니다~~ — 해결됨 (2026-09-20)

`tokens.css`에 `--color-brand-lv2`(#00aeff)·`--color-brand-lv3`(#5f42ff)가 들어와,
`FitScore`가 `bg-gradient-to-r from-brand-lv2 to-brand-lv3 bg-clip-text`로 그라데이션
텍스트를 표시합니다(`8758ed7` "적합도 텍스트 브랜드 컬러 적용"). 장소추가/숙소변경
모달의 "워크샵 적합도 N%"(2026-09-18, §10)도 같은 토큰을 씁니다.

- **남은 잔재**: `FitScore` 위 docstring이 아직 "zinc-900 단색으로 표시 → B-11" 이라고
  적혀 있음 → [todo/minor-cleanups.md](../todo/minor-cleanups.md) 7번
- **관련 코드**: [plan-design-content-list.tsx](../../src/widgets/plan-design/ui/plan-design-content-list.tsx)의 `FitScore`

### ✅ B-12. 일정설계 "추천" 탭의 구획 구성 (해결됨)

기획이 문구·구성을 확정함:

- `SEASONAL` → `` `방문하시는 ${월}월의 ${지역} 관광지` ``(지역 필터 없으면 "충남").
  `월`은 검색바에서 고른 방문 월(`searchCondition.month`) 기준 — 오늘 날짜가 아닙니다.
  검색바를 안 거치고 `/plan`에 직접 들어와 `month`가 없으면만 오늘 날짜의 월로 대신
  ([resolveVisitMonth](../../src/entities/tourism-content/lib/visit-month.ts))
- `POPULAR` → `` `${지역}의 가장 인기있는 관광지` ``
- 로그인 시 맨 앞에 `PERSONALIZED` 구획 추가 → `` `${닉네임}님이 좋아하실 것 같은 관광지` ``
  (`type=PERSONALIZED`의 `isWished` 항상 `false` 버그는 2026-09-18 백엔드 커밋
  `9315847`로 해결됨 → [problem/personalized-iswished-backend-bug.md](2026-09-21-personalized-iswished-backend-bug.md))
- "더 많은 관광지 찾아보기" 버튼은 이제 다른 탭으로 이동하지 않고, 같은 구획에 6개씩
  이어붙입니다(`useTourismContentSection`, `useInfiniteQuery`)
- **관련 코드**: [plan-design-section.tsx](../../src/widgets/plan-design/ui/plan-design-section.tsx)의
  `recommendSections`, [tourism-content-queries.ts](../../src/entities/tourism-content/api/tourism-content-queries.ts)의
  `useTourismContentSection`

### ~~B-15. 일정 생성 성공 후 결과를 보여줄 화면이 없음~~ — 해결됨 (착수, 2026-09-07)

일정생성 결과 화면(`/plans/[planId]`) 착수와 함께 해결했습니다. 생성 성공 시 장바구니를
비우고 즉시 그 화면으로 이동합니다(drawer 안 완료 안내는 제거).

- **관련 코드**: [plan-cart-drawer.tsx](../../src/widgets/plan-design/ui/plan-cart-drawer.tsx),
  [plan-detail-section.tsx](../../src/widgets/plan-detail/ui/plan-detail-section.tsx)
- **남은 것**: 결과 화면 자체는 Phase 0~4(레이아웃·카드 4 states·미트볼 이름수정)까지
  구현된 상태입니다. 나머지 phase는 `docs/plan-detail-handoff.md` 참고

### ~~B-18. 일정생성 결과 화면 편집 모드의 "시간 입력"(카드별 수동 시간 지정)~~ — 범위 제외 (2026-09-07)

Phase 6~7(편집 모드·드래그 순서 변경) 작업 중 Figma 주석에서 카드마다 시간을 수동으로
입력/수정하는 인터랙션을 발견했습니다. 원본 지시서(`일정생성 페이지 작업.txt`) 본문에는
이 기능이 설명돼 있지 않고, `PUT /api/v1/plans/{planId}/contents` 요청 바디도
`{days: [{dayNumber, contentIds}]}`뿐이라 시간 값을 보낼 필드 자체가 없었습니다
(api-spec.md 11).

- **결정**: 기획 확인 결과 이번 범위에서 **구현하지 않음**. 카드 시간은 서버가 내려주는
  `startTime` 그대로 표시만 합니다
- **관련 코드**: [plan-detail-edit-card.tsx](../../src/widgets/plan-detail/ui/plan-detail-edit-card.tsx),
  [use-plan-edit.ts](../../src/widgets/plan-detail/model/use-plan-edit.ts)

## 팀 회의 안건 (checklist/team-review-pending.md)

### ~~T-1. 여행 시작일을 "해당 월 1일"로 고정한 것~~ — 논의 자체가 무의미해짐 (2026-09-12)

검색바는 **월까지만** 받는데(`2026-08`) `POST /api/v1/plans/generate`는 `startDate`(`YYYY-MM-DD`)를
요구합니다. 그래서 해당 월 1일을 시작일로 썼습니다.

**2026-09-12**: 백엔드가 `startDate`/`endDate`를 요청·응답에서 완전히 폐지하고
`visitMonth`(`YYYYMM`)+`stayDays`만 받도록 바꿨습니다
([issue/2026-09-12-backend-api-sync.md](../issue/2026-09-12-backend-api-sync.md) 5번).
"시작일을 며칠로 고정할지" 자체가 더 이상 필요 없는 질문이 됐습니다 — 이제 보낼 건
검색바가 이미 갖고 있는 `month`(`YYYY-MM`)를 `YYYYMM`으로 포맷만 바꾼 값입니다.
`PLAN_START_DAY_OF_MONTH`/`addDays`/`startDate` 관련 코드는 삭제 대상입니다. 단,
콘텐츠 상세 만족도 조회의 `visitMonth` 기준일 규칙은 이 항목과 별개이니 그대로 둡니다.

- **고칠 곳**: `search-condition-mapper.ts`에서 `startDate`/`endDate` 계산 로직
  (`PLAN_START_DAY_OF_MONTH`, `addDays`) 제거, `visitMonth: month.replace("-", "")`
  같은 변환으로 교체 — 미반영 상태(PR #12가 시도했으나 하이픈 제거를 빠뜨려 여전히
  잘못됨, [issue/2026-09-12-pr12-review.md](../issue/2026-09-12-pr12-review.md) 🔴4)

### ~~T-2. 참가 인원 범위가 UI와 API에서 다름~~ — 해결됨 (2026-09-13)

`api-spec.md` API 7 검증은 **10~50명**인데, 검색바는 기존에 **2명부터** 받고 있어
2~9명 입력이 `INVALID_REQUEST`(400)가 되는 문제가 있었습니다.

**최종 결정**: 검색바 하한을 **10명**으로 올리고, 기본값도 **10명**으로 설정했습니다
(워크숍 최소 인원을 10명으로 정의). 상한(50명)은 기존과 동일.

- **고친 곳**: [workshop-search-store.ts](../../src/entities/plan-draft/model/workshop-search-store.ts)의
  `MIN_PEOPLE_COUNT`(2→10)와 `peopleCount` 초기값(null→10),
  [people-select-panel.tsx](../../src/widgets/workshop-search-bar/ui/people-select-panel.tsx)의
  안내 문구, `search-condition-mapper.ts`의 `MIN_PARTICIPANT_COUNT` 적용(하한 방어 로직 추가)

### ~~T-4. 성별 비율이 AI에 전달되지 않음~~ — 최종 결정 (2026-09-13)

검색바는 "남성 많음 / 여성 많음 / 절반"을 받는데, **`POST /api/v1/plans/generate` 요청
본문에 성별 필드가 없습니다** (`api-spec.md` 941~952행). 반면 AI 연동 계약(1067행)에는
`gender_ratio`를 AI 서버로 넘긴다고 적혀 있습니다.

→ 백엔드가 성별 값을 받을 통로가 없어, **AI는 성별을 모른 채 일정을 만듭니다.**

**최종 결정**: 성별은 보내지 않습니다. 검색바 입력 UI는 그대로 유지 — 나중에 백엔드
요청 본문에 성별 필드가 생기면 되살립니다. `app/(routes)/plan/page.tsx`의
`searchCondition` 조립부에 이 결정을 명시하는 주석을 남겨뒀습니다.

- **되살릴 곳**: 필드가 생기면 `GeneratePlanRequest`에 추가하고
  `WorkshopSearchCondition`에 `genderRatio`를 되살린 뒤 매퍼에 변환 규칙 추가

### ~~T-5. 목록 API가 총 개수를 주지 않아 번호 페이지네이션이 불가능~~ — 해결됨 (2026-09-12)

`GET /api/v1/tourism/contents` 응답에 `totalCount`/`totalPages`가 추가됐습니다
([backend-pending.md](../checklist/backend-pending.md) A-6,
[issue/2026-09-12-backend-api-sync.md](../issue/2026-09-12-backend-api-sync.md) 2번).
`1 2 3 … 12`식 번호 페이지네이션을 이제 그대로 구현할 수 있습니다 — 아직 프론트
코드는 미반영(화면 자체가 이 필드를 안 읽음). 일정설계 화면 페이지네이션 UI 붙일 때
`totalPages`로 번호 목록을 그리세요.

### ~~T-7. 장바구니 최대 개수를 25개로 둔 것 (백엔드 문서는 10개)~~ — 해결됨 (2026-09-13)

기획 지시(2026-09-06)로 장바구니(`MAX_CART_CONTENT_COUNT`) 상한을 25개로 구현했었는데,
`api-spec.md` 1132행은 `POST /api/v1/plans/generate`의 `selectedContentIds`가 **"중복 없이
1~10개"**라고 적혀 있어 어긋났습니다.

**최종 결정**: `api-spec.md` 기준대로 **10개**로 확정하고, 상한에 도달하면 안내 문구를
보여주도록 했습니다(디자이너 UI 전달 전까지 임시 구현).

- **고친 곳**: [plan-limits.ts](../../src/entities/plan-draft/model/plan-limits.ts)의
  `MAX_CART_CONTENT_COUNT`(25→10)

### ~~T-9. 일정생성 결과 화면 "장소 추가"의 8개/일·25개/총 상한도 T-7과 같은 25 사용~~ — 해결됨 (2026-09-13)

일정생성 결과 화면(`/plans/[planId]`) 편집 모드의 "장소 추가" 모달도 T-7과 **같은 상수**
(`MAX_CART_CONTENT_COUNT`)를 재사용하므로 T-7 해결로 자동으로 10개가 됐습니다.
이 모달은 기존에 상한 도달 시 행이 `disabled`될 뿐 안내 문구가 없었는데, T-7과 같은
스타일의 안내 문구를 추가했습니다. 하루 8개 상한(`MAX_CONTENTS_PER_DAY`)은 지시서에
명시된 값이라 이번 변경 대상이 아닙니다.

- **고친 곳**: [plan-detail-add-content-modal.tsx](../../src/widgets/plan-detail/ui/plan-detail-add-content-modal.tsx)
- **관련 코드**: [use-plan-edit.ts](../../src/widgets/plan-detail/model/use-plan-edit.ts)

### ~~T-10. AI 제안서 "PDF 형식으로 저장하기" — 백엔드에 PDF 변환 결과물이 없음~~ — 해결됨 (2026-09-12)

백엔드가 제안서 생성 응답에 실제로 `pdfUrl`(PDF 변환 결과, S3 presigned URL)을 내려주기
시작했습니다 — DOCX를 S3에 저장할 때 PDF로도 변환해 함께 저장하도록 바뀜
([issue/2026-09-12-backend-api-sync.md](../issue/2026-09-12-backend-api-sync.md) 7번).
필드명도 `previewUrl`/`downloadUrl` → `docxUrl`/`pdfUrl`로 개명됐습니다. **단, `pdfUrl`은
PDF 변환이 실패하면 `null`이 옵니다** — "PDF 형식으로 저장하기" 항목은 `pdfUrl`이
`null`일 때 비활성 처리하는 nullable 분기가 필요합니다(placeholder 자체를 없애는 건
아님). PR #12가 이 방향으로 고치려 시도했으나 타입을 `pdfUrl: string`으로 non-null
선언해 null 케이스를 못 잡음 —
[issue/2026-09-12-pr12-review.md](../issue/2026-09-12-pr12-review.md) 🟠5 참고.

- **고칠 곳**: `entities/plan/model/types.ts`의 `Proposal.pdfUrl`을
  `string | null`로, `plan-detail-proposal-viewer.tsx`의 다운로드 드롭다운에 null 분기
  추가
- **관련 코드**: [plan-detail-proposal-viewer.tsx](../../src/widgets/plan-detail/ui/plan-detail-proposal-viewer.tsx)
