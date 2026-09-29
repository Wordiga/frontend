# 백엔드 확인·대기 항목

- **최종 확인**: 2026-09-29 (A-17 추가. 그 외는 2026-09-21에 코드·백엔드 `main`(`bf748c2`)과 대조. PR #54 미반영분은 C절)
- 각 항목은 **백엔드 담당자에게 물어보거나, 배포를 기다려야** 진행됩니다

---

## A. 물어봐야 할 것

### ~~A-1. `categoryName`은 정식 응답 필드인가?~~ — 해결됨 (2026-09-05)

`api-spec.md` a71e639(2026-09-02) 갱신으로 `items[].categoryName`이 정식 응답 필드로 등재됐습니다.
`TourismContentSummary.categoryName`의 `?`를 제거했습니다 (여전히 nullable이라 `??` 라벨 대체 로직은 유지).

- **관련 코드**: [types.ts](../../src/entities/tourism-content/model/types.ts)

### ☐ A-2. 관람 소요시간(`estimatedDurationMin`)을 줄 계획이 있는가?

`tourism-content-api.md`에 "현재 미제공"으로 적혀 있고 DTO에도 없습니다(2026-08-19 재확인).
그런데 **Figma 카드 디자인에는 "관람 N분 소요" 줄이 있습니다.**

- **현재 프론트 동작**: 값이 없으면 그 줄을 렌더링하지 않음 (카드 높이가 한 줄 줄어듦)
- **주지 않기로 하면**: 디자이너와 카드 레이아웃을 확정해야 합니다
- 프론트 카드 컴포넌트는 이미 준비돼 있어, 배포되면 **호출부 2줄**이면 켜집니다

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
[problem/personalized-iswished-backend-bug.md](../problem/personalized-iswished-backend-bug.md).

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
[team-review-pending.md](team-review-pending.md) T-5. 번호 페이지네이션 구현 가능.

### ☐ A-7. 목록 응답의 `lDongSignguCd`가 실서버에서 항상 `null`입니다

명세에는 `items[].lDongSignguCd`(법정동 시군구 코드)가 있지만, 로컬 백엔드 응답을
직접 확인한 결과 **모두 `null`** 이었습니다 (2026-09-05, `type=SEASONAL` 응답 샘플).

- **막힌 것**: 일정설계 카드의 부제목이 목업상 "보령시 · 관광지"인데, 코드가 없으면
  시군구명을 붙일 수 없습니다
- **현재 프론트 동작**: 코드가 없으면 `addr1`에 들어 있는 시군구명을 찾아 대신 씁니다
  (가장 긴 이름 우선 — "천안시"보다 "천안시 서북구") →
  [region-name.ts](../../src/entities/tourism-content/lib/region-name.ts)
- **물어볼 것**: 채울 계획이 있는지. 안 준다면 지역 필터(`lDongSignguCd` 쿼리)는
  정상 동작하는데 응답에만 없는 것이라 불일치가 이상합니다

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

### ☐ A-9. 일정 카드의 실내 여부·우천시 추천 — ~~백엔드 미제공~~ → **API 생김(2026-09-21, PR #54), 프론트 미반영**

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

---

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

### ☐ A-14. 제안서 생성 후에도 재생성(`POST /proposals`)·콘텐츠 수정(`PUT /contents`)을 API 레벨에서 허용해도 되는가?

`/plans/[planId]` 화면은 제안서가 생기면 "AI 제안서 생성"·"편집" 버튼을 프론트에서
숨기지만, 이건 UI 레벨 방어일 뿐입니다. `api-spec.md`를 확인한 결과 **백엔드 API
자체엔 막는 로직이 없어서**, 유저가 DevTools/Postman으로 두 API를 직접 호출하면
그대로 통과합니다.

- **재생성(`POST /plans/{planId}/proposals`)**: [api-spec.md:1661](../../../backend/docs/api-spec.md)에
  "다시 생성하면 기존 제안서를 교체합니다"라고 **명시적으로 허용**돼 있고,
  `PROPOSAL_ALREADY_EXISTS` 같은 방어 에러 코드도 없습니다([api-spec.md:1697-1705](../../../backend/docs/api-spec.md)).
  즉 매번 AI 서버 호출·S3 저장이 실제로 다시 일어납니다 — 의도한 정책인지,
  아니면 리소스 낭비를 막기 위해 서버 쪽에서도 막아야 하는지 확인 필요.
- **콘텐츠 수정(`PUT /plans/{planId}/contents`)**: §11 Error Code 표에도 "제안서
  있으면 수정 불가" 코드가 없어 그냥 정상 처리됩니다. 더 큰 문제는 §9(상세 조회)
  응답엔 있는 `proposal` 필드가 §11(콘텐츠 수정) 응답 스펙엔 아예 없어서, 편집 후
  기존 제안서가 자동으로 무효화/삭제되는지 스펙만으로는 알 수 없습니다. 별도
  삭제 로직이 없다면 **콘텐츠는 바뀌었는데 이미 발급된 DOCX/PDF는 예전 콘텐츠
  기준 그대로 남는** 정합성 문제가 생깁니다.
- **물어볼 것**: (1) 재생성을 리소스 낭비로 보고 막아야 하는지, 막는다면
  `PROPOSAL_ALREADY_EXISTS`류 409 에러코드 신설 필요. (2) 제안서가 있는 일정의
  콘텐츠 수정을 막을지, 아니면 수정 시 기존 제안서를 서버가 자동으로
  삭제(`DELETE /proposals/{id}`와 동일 처리)할지.
- **현재 프론트 동작**: 정상 흐름에서만 두 버튼을 숨겨 우회를 유도하지 않을
  뿐, 직접 호출을 막는 별도 처리는 없음.
- **관련 코드**: [plan-detail-header.tsx](../../src/widgets/plan-detail/ui/plan-detail-header.tsx),
  [plan-detail-section.tsx](../../src/widgets/plan-detail/ui/plan-detail-section.tsx),
  [plan-queries.ts](../../src/entities/plan/api/plan-queries.ts)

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

### ☐ A-16. "장소 추가"/"숙소 변경" 목록이 페이지당 요청한 개수(10개)만큼 안 채워질 때가 있음

`GET /tourism/contents/places`와 "숙소 변경"이 쓰는 `GET /tourism/contents?contentTypeId=32&capacitySatisfied=true`
둘 다 **서버가 먼저 페이지를 다 채운 뒤에 축제·숙소(또는 수용 불가 숙박)를 걸러내는
방식**이라(`TourismContentService.getPlaces()`의 `excludeContentTypes()` 참고), 그렇게
걸러지는 항목이 섞인 페이지는 화면에 `size`로 요청한 개수보다 적게 보입니다. 프론트
"숙소 변경"에서 캠핑(`AC05`)을 한 번 더 클라이언트 필터로 거르는 것도 같은 이유로 같은
증상을 만듭니다([plan-detail-add-content-modal.tsx](../../src/widgets/plan-detail/ui/plan-detail-add-content-modal.tsx)).

- **재현**: "장소 추가" 모달에서 페이지 크기(10)를 요청했는데 그 페이지에 축제·숙소가
  여러 개 섞여 있으면, 실제로 화면에 뜨는 카드가 10개보다 적습니다. 다음 페이지로
  넘어가면 다시 채워질 수도, 또 모자랄 수도 있습니다.
- **요청할 것**: `GET /tourism/contents`(또는 `/places`)에 타입을 제외하고 조회할 수
  있는 파라미터(예: `excludeContentTypeId`)를 추가해서, 페이지네이션 전에 제외가
  끝나도록 해주세요. `theme`를 다중값으로 확장하는 대안도 가능하지만, `theme` 코드가
  늘어날 때마다 프론트가 "제외할 테마 빼고 나머지 전부"를 나열해야 해서 exclude
  파라미터 쪽이 더 안전합니다.
- **막힌 것**: 없음 — UI가 깨지진 않고 그냥 목록이 페이지 크기보다 짧게 보이는
  정도라 급한 이슈는 아닙니다. 사용자 체감상 "가끔 개수가 들쭉날쭉하다" 정도.
- **관련 코드**: [plan-detail-add-content-modal.tsx](../../src/widgets/plan-detail/ui/plan-detail-add-content-modal.tsx),
  [tourism-content-mock.ts](../../src/entities/tourism-content/api/tourism-content-mock.ts)의
  `getMockTourismPlaces`(같은 한계를 mock도 동일하게 재현)
- **2026-09-21 추가**: 같은 날 머지된 PR #54가 캠핑(`AC05`)을 서버에서 전면 제외하므로,
  "숙소 변경"의 클라이언트 캠핑 필터에서 오던 부족분은 프론트 필터를 걷어내면 사라집니다
  (C-4). `/places`의 축제·숙소 후처리 필터 문제는 그대로입니다.

### ☐ A-17. 관광사진 검색(`searchPhotos`)에 캐시를 붙일 수 있는가? (발견 2026-09-29)

관광 콘텐츠 상세 조회(`GET /api/v1/tourism/contents/{contentId}`)가 부르는 KTO 호출 중 **`TourismApiClient.searchPhotos(title)`만 `@Cacheable`이 없습니다**
(`TourismContentDetailService.getDetail` → `fetchSeasonalImages`). 공통·소개·반복·이미지·만족도 분석은 모두 6시간 캐시라,
같은 장소를 다시 조회하면 KTO로 나가는 것은 이 호출 하나뿐입니다.

- **왜 중요한가**: KTO 호출 한도가 부족한 상황에서, 상세 화면 1회 조회마다 이 호출이 1~2회(상세 섹션 + 검색조건이 있으면 만족도 조회) 나갑니다.
- **프론트가 이미 한 것**: SEO 메타데이터용 서버 조회는 Next 데이터 캐시(장소별 6시간)로 묶어, 조회마다 늘어나지 않게 했습니다.
- **요청**: `searchPhotos`에 기존 캐시와 같은 방식(예: `cacheNames = "tourismPhotos", key = "#keyword"`, 6시간)을 붙여줄 수 있는지. 붙이면 같은 장소 재조회의 KTO 호출이 0이 됩니다.

---

## C. 이미 배포됐지만 프론트가 아직 반영 안 한 것 — 백엔드 PR #54 (2026-09-21)

백엔드 `main` `0663ad0`(2026-09-21 17:18 머지)에 들어간 변경 중 프론트 코드에 대응이
없는 것들입니다. 반영 순서·세부는 [plan-detail-handoff.md](../plan-detail-handoff.md) §12.
**코드 작업은 사용자 지시 후 시작**(2026-09-21 세션은 문서만 갱신).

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

---

## B. 배포를 기다리는 것 — 배포되면 아래 "할 일"만 하면 됩니다

### ~~B-1. `GET /api/v1/wishes` 신설 (전체 위시 반환)~~ — 불필요해짐 (2026-08-24)

마이페이지 위시리스트가 **시 폴더 → 폴더 내부 콘텐츠** 구조로 확정돼, 기존 `GET /api/v1/wishes` + `GET /api/v1/wishes/{folderName}`만으로 구현 가능합니다. 신규 엔드포인트 요청 철회. 화면 구현 완료(2026-08-25) → `/wishlist`, `/wishlist/[folderName]`

(경로 정정 2026-08-24, 수정 완료 2026-08-25 → [done/2026-08-25-wish-folder-api-path-mismatch.md](../done/2026-08-25-wish-folder-api-path-mismatch.md))

### ☐ B-2. `TourismContentDto.estimatedDurationMin` 배포 (위 A-2)

**배포되면:**

- `entities/tourism-content/model/types.ts`의 `TourismContentSummary`에 `estimatedDurationMin: number | null` 추가
- `widgets/tourism-content-carousel/ui/tourism-content-carousel-section.tsx`에서 `durationMinutes={content.estimatedDurationMin}` 연결

### ~~B-3. `categoryName` 공식화 (위 A-1)~~ — 해결됨 (2026-09-05)
