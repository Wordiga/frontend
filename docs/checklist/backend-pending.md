# 백엔드 확인·대기 항목

- **최종 확인**: 2026-09-14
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

### ☐ A-4. `type=PERSONALIZED`에서 `isWished`가 항상 `false`인 버그 — 수정 일정

GitHub 이슈로 기록돼 있습니다 → [problem/personalized-iswished-backend-bug.md](../problem/personalized-iswished-backend-bug.md)
개인화 추천 화면 착수 **전에** 처리돼야 합니다.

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

### ☐ A-9. 일정 카드의 실내 여부·우천시 추천 — 백엔드 미제공 (지시서에 이미 명시됨)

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

### ☐ A-11. `GET /api/v1/weather`의 관측소 매핑(`ASOS_STATION_BY_SIGUNGU_CODE`)이 실제 법정동코드와 다름 — 군(郡) 지역은 매핑 자체가 없음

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
