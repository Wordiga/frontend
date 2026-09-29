# 백엔드 확인·대기 항목

- **최종 확인**: 2026-09-29 (A-18·A-19 추가, 해결 항목 정리. 백엔드 `main` `bf748c2`와 대조)
- 각 항목은 **백엔드 담당자에게 물어보거나, 배포를 기다려야** 진행됩니다
- 해결·결정이 끝난 항목(A-1·3~~6·8~~13·15, B-1·3, C-1~4)은
  [done/2026-09-29-checklist-resolved.md](../done/2026-09-29-checklist-resolved.md)로 옮겼습니다. 번호는 그대로 둡니다

---

## A. 물어봐야 할 것

### ☐ A-2. 관람 소요시간(`estimatedDurationMin`)을 줄 계획이 있는가?

`tourism-content-api.md`에 "현재 미제공"으로 적혀 있고 DTO에도 없습니다(2026-08-19 재확인).
그런데 **Figma 카드 디자인에는 "관람 N분 소요" 줄이 있습니다.**

- **현재 프론트 동작**: `TourismContentCard`의 "관람 N분 소요" 줄 JSX가 주석 처리돼 있고,
  `durationMinutes` prop만 남아 있습니다(그래서 lint 미사용 경고가 납니다)
- **주지 않기로 하면**: 디자이너와 카드 레이아웃을 확정하고, 주석 처리된 줄과 prop을 지웁니다
- 배포되면 할 일은 아래 B-2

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
- **2026-09-29 참고**: 목록 만족도 계산(`getContentListWithSatisfaction`)이 이 값을
  `item.getLDongSignguCd()`로 넘깁니다. 여전히 `null`이라면 목록 `satisfactionScore`에도
  영향이 있을 수 있어, A-19와 같이 물어보면 좋습니다

### ☐ A-12 잔여. `api-spec.md`의 `PUT /plans/{planId}/contents` 응답 표에 `cost`가 없음

A-12(1인 단가 `cost.perPersonShare`) 자체는 백엔드 구현이 끝났습니다(해결 기록은 done 파일).
코드는 세 응답이 같은 `Content.from()`을 공유해 `cost`가 실제로 내려오는데, **문서만 누락**된 상태입니다.

- 백엔드 문서는 우리 권한이 아니라 직접 고치지 않습니다. **다음에 백엔드에 수정 요청을
  보낼 때 이 문서 갭도 같이 언급**합니다(사용자 지시, 2026-09-17)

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

### ☐ A-16. "장소 추가" 목록이 페이지당 요청한 개수(10개)만큼 안 채워질 때가 있음

`GET /tourism/contents/places`는 **서버가 먼저 페이지를 다 채운 뒤에 축제·숙소를 걸러내는
방식**이라(`TourismContentService.getPlaces()`의 `excludeContentTypes()`), 걸러지는 항목이
섞인 페이지는 화면에 `size`로 요청한 개수보다 적게 보입니다. "숙소 변경"이 쓰는
`GET /tourism/contents?contentTypeId=32&capacitySatisfied=true`도 수용 불가 숙박을
페이지를 자른 뒤에 거르므로(`filterCapacity`) 같은 증상이 날 수 있습니다.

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
- **2026-09-21 정리됨**: 예전 "숙소 변경"의 클라이언트 캠핑(`AC05`) 필터에서 오던 부족분은
  필터를 제거해 사라졌습니다(C-4, done 파일 참고)

### ☐ A-17. 관광사진 검색(`searchPhotos`)에 캐시를 붙일 수 있는가? (발견 2026-09-29)

관광 콘텐츠 상세 조회(`GET /api/v1/tourism/contents/{contentId}`)가 부르는 KTO 호출 중 **`TourismApiClient.searchPhotos(title)`만 `@Cacheable`이 없습니다**
(`TourismContentDetailService.getDetail` → `fetchSeasonalImages`). 공통·소개·반복·이미지·만족도 분석은 모두 6시간 캐시라,
같은 장소를 다시 조회하면 KTO로 나가는 것은 이 호출 하나뿐입니다.

- **왜 중요한가**: KTO 호출 한도가 부족한 상황에서, 상세 화면 1회 조회마다 이 호출이 1~2회(상세 섹션 + 검색조건이 있으면 만족도 조회) 나갑니다.
- **프론트가 이미 한 것**: SEO 메타데이터용 서버 조회는 Next 데이터 캐시(장소별 6시간)로 묶어, 조회마다 늘어나지 않게 했습니다.
- **요청**: `searchPhotos`에 기존 캐시와 같은 방식(예: `cacheNames = "tourismPhotos", key = "#keyword"`, 6시간)을 붙여줄 수 있는지. 붙이면 같은 장소 재조회의 KTO 호출이 0이 됩니다.

### ☐ A-18. 축제 목록(`GET /tourism/contents/festivals`) 응답에 축제 기간을 추가해 줄 수 있는가? (발견 2026-09-29)

장소 상세 모달의 "근처 축제 정보" 구획은 축제마다 **기간**(`2026.10.01 ~ 2026.10.05`)을 보여줘야 하는데,
`/festivals` 목록 응답(`TourismContentDto`)에는 행사 기간 필드가 없습니다.

- **현재 프론트 동작**: 목록으로 받은 축제 최대 4개(`NEARBY_FESTIVAL_SIZE`) **각각에 대해 상세 API를
  한 번씩 더 불러** `intro.eventStartDate`/`eventEndDate`/`eventPlace`를 채웁니다
  ([tourism-content-nearby-festival-list.tsx](../../src/entities/tourism-content/ui/tourism-content-nearby-festival-list.tsx),
  [festival-display.ts](../../src/entities/tourism-content/lib/festival-display.ts)). 모달을 열 때마다 상세 조회가
  최대 4회 늘고, 캐시되지 않은 장소면 KTO 호출도 그만큼 늘어납니다(A-17과 같은 한도 문제)
- **백엔드 쪽 원인(코드 확인)**: `TourismContentService.festivals()`는 KTO `searchFestival2`를 호출하는데,
  이 KTO 응답엔 항목마다 `eventstartdate`/`eventenddate`가 이미 들어 있습니다. 백엔드의 목록 항목 DTO
  `AreaBasedItem`에 이 두 필드가 없어 역직렬화 단계에서 버려지고, `toDto()`도 옮기지 않습니다
- **요청**: `/festivals` 응답 `items[]`에 `eventStartDate`·`eventEndDate`(가능하면 `eventPlace`도) 추가.
  추가 KTO 호출 없이 이미 받은 값을 내려주기만 하면 됩니다. 형식은 상세 `intro`와 같게(`"20261001"` 문자열이면
  프론트가 이미 변환 로직을 갖고 있음)
- **배포되면**: `TourismContentSummary`(또는 축제 전용 타입)에 필드 추가, 근처 축제 구획의 상세 추가 조회를 제거

### ☐ A-19. "장소 추가" 목록(`GET /tourism/contents/places`)의 만족도가 항상 `null` (발견 2026-09-29)

일정 편집의 "장소 추가" 모달 row는 `satisfactionScore`가 있으면 "워크숍 적합도 N%"를 보여주는데
([plan-detail-add-content-row.tsx](../../src/widgets/plan-detail/ui/plan-detail-add-content-row.tsx)),
`/places` 응답은 이 값이 **항상 `null`** 이라 적합도 줄이 한 번도 뜨지 않습니다. `/plan` 목록 카드는 정상입니다.

- **백엔드 쪽 원인(코드 확인)**: `GET /tourism/contents`(컨트롤러 → `getContentListWithSatisfaction`)는 항목마다
  `satisfactionService.calculate()`로 `satisfactionScore`를 채웁니다. 반면 `/places`(`getPlaces`)는 만족도 계산이
  없는 `getContentList()`를 바로 부르고, 계산에 필요한 `visitDate`·`ageGroups`·`stayNights`도 파라미터로 받지 않습니다
- **요청**: `/places`도 `/contents`처럼 만족도를 채워 주세요. 그러려면 `visitMonth`(또는 `visitDate`)·`ageGroups`를
  받을 수 있어야 합니다 — `visitMonth`는 일정 응답(`plan.visitMonth`)에 있어 바로 넘길 수 있지만,
  참가 연령대는 일정 응답에 없어 **서버가 `planId`로 일정 조건을 찾아 쓰는 방식**(예: `/places?planId=`)도 함께 물어볼 것
- **막힌 것**: 장소 추가 row의 적합도 표시(기능은 구현돼 있고 값만 없음)
- **배포되면**: `TourismPlacesParams`에 새 파라미터 추가, `plan-detail-add-content-modal.tsx`에서 일정 값 전달

---

## B. 배포를 기다리는 것 — 배포되면 아래 "할 일"만 하면 됩니다

### ☐ B-2. `TourismContentDto.estimatedDurationMin` 배포 (위 A-2)

**배포되면:**

- `entities/tourism-content/model/types.ts`의 `TourismContentSummary`에 `estimatedDurationMin: number | null` 추가
- `entities/tourism-content/ui/tourism-content-card.tsx`의 주석 처리된 "관람 N분 소요" 줄(과 `TimeIcon` import) 복원
- `widgets/tourism-content-carousel/ui/tourism-content-carousel-section.tsx`에서 `durationMinutes={content.estimatedDurationMin}` 연결
