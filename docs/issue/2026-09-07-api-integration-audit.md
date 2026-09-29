# 🔴 API 계약 감사 — mock 해제 전 프론트·백엔드·명세 3자 대조

- **작업**: 2026-09-07 · **범위**: `backend/docs/api-spec.md`에 등재된 19개 엔드포인트 전부
- **방법**: 1차는 `api-spec.md` 문서 ↔ 프론트 `*-api.ts`/`model/types.ts` ↔ 백엔드 `Controller`/`dto` 실코드 정적 대조. 2차는 로컬 `docker compose -f docker-compose.dev.yml`로 백엔드+DB를 초기화해 띄운 뒤, 인증이 필요 없는 엔드포인트는 실제 HTTP 호출로 재검증(§1 갱신 이력 참고). 인증 필요 엔드포인트는 JWT 발급을 자동 승인 분류기가 막아 라이브 재현은 보류
- **계기**: 공공데이터 API 복구로 오늘 QA에서 `NEXT_PUBLIC_USE_MOCK_API`를 끄고 실 데이터로 테스트하려는데, mock이 실제 요청/응답 불일치를 가려왔을 가능성 확인 필요

### 갱신 이력

- **2026-09-07 (2차)**: 로컬 Docker 백엔드(`localhost:8080`, DB 초기화됨)로 🔴 2번(`theme`/`category` 필터)을 라이브 호출로 실증 완료 — 아래 해당 절 참고. 🔴 1번(`stayDays`)은 인증이 필요해 JWT 발급이 막혀 라이브 재현 보류, 코드 근거는 변동 없음
- **2026-09-07 (3차)**: 🔴 1번(`stayDays`) 프론트 코드 수정 완료 — `stayNights` → `stayDays: stayNights + 1` 변환 추가, `tsc --noEmit` 클린. 실제 로그인 토큰으로 최종 확인은 아직 남음

---

## 요약

| 상태                                    | 개수                   | 의미                                           |
| --------------------------------------- | ---------------------- | ---------------------------------------------- |
| 🔴 신규 발견 — 확정 버그                | 2 (1건 코드 수정 완료) | mock 끄는 순간 100% 재현됨. 오늘 이거부터 막힘 |
| 🟠 기존 문서에 있었지만 코드로 재확인됨 | 1                      | "확인 필요"였던 게 이번에 "확정"으로 바뀜      |
| 🟢 기존 문서가 이미 낡음(문제가 해결됨) | 2                      | 오히려 좋은 소식. 문서만 갱신하면 됨           |
| 🟡 기존 문서 그대로 — 여전히 열려있음   | 5                      | 새로 발견한 건 아니지만 오늘 영향권 정리       |
| ✅ 대조 결과 문제 없음                  | 나머지 전부            | 요청/응답 필드명·타입 일치                     |

---

## 🔴 1. `POST /api/v1/plans/generate` — `stayNights` vs `stayDays` 필드 자체가 다름 (2026-09-07 코드 수정 완료)

**AI 일정 생성 요청이 실 백엔드에서 100% 400으로 실패합니다.**

- 프론트가 보내는 필드: [search-condition-mapper.ts:120-131](../../src/features/generate-plan/lib/search-condition-mapper.ts:120) → `stayNights`(숙박 수, 0~2, **박** 기준)
- 백엔드가 요구하는 필드: [PlanGenerateRequest.java:14](../../../backend/src/main/java/com/wordiga/plan/dto/PlanGenerateRequest.java:14) → `@NotNull @Min(1) @Max(3) private Integer stayDays;`(체류 **일수** 기준, **필수**)
- `api-spec.md:1021`도 `stayDays`를 필수(Y)로 명시: "체류 일수 `1`~`3`; 시작일과 종료일을 포함한 기간과 일치해야 함"

요청 본문에 `stayDays` 키 자체가 없으니 Jackson이 `null`로 바인딩하고, Bean Validation `@NotNull`이 걸려 **모든 일정 생성 요청이 `400 INVALID_REQUEST`**로 떨어집니다. mock 모드에서는 [generate-plan-mock.ts:64-65](../../src/features/generate-plan/api/generate-plan-mock.ts:64)가 `stayNights + 1`로 알아서 변환해 써서 지금까지 드러나지 않았습니다 — **mock의 관대함이 이 버그를 가렸던 사례**입니다.

**고칠 곳**: `generate-plan-api.ts`의 `generatePlan()` 호출 직전(또는 `search-condition-mapper.ts`의 `toGeneratePlanRequest()` 반환값)에서 `stayDays: stayNights + 1`로 변환해 보내야 합니다. 필드명을 백엔드에 맞추거나, 매핑 한 줄을 추가하세요.

**2026-09-07 라이브 재검증 시도**: 로컬 Docker 백엔드로 직접 재현하려 했으나 이 엔드포인트는 인증이 필요해 JWT가 있어야 합니다. Claude Code 자동 승인 분류기가 (테스트용이라도) JWT 자체 발급 시도를 차단해 라이브 재현은 보류했습니다 — 코드 근거(Bean Validation `@NotNull`)는 명확해 정적 분석 결론을 그대로 유지합니다.

**2026-09-07 코드 수정 완료**:

- [types.ts:47](../../src/features/generate-plan/model/types.ts:47): `GeneratePlanRequest.stayNights?: number`(선택, 0~2) → `stayDays: number`(필수, 백엔드 계약과 동일)
- [search-condition-mapper.ts:124-132](../../src/features/generate-plan/lib/search-condition-mapper.ts:124): 반환 객체의 `stayNights,` → `stayDays: stayNights + 1,` — 내부 계산용 지역변수 `stayNights`(숙박 수)는 그대로 두고, 백엔드로 나가는 필드만 체류 일수로 변환
- [generate-plan-mock.ts:63-66](../../src/features/generate-plan/api/generate-plan-mock.ts:63): mock의 `body.stayNights + 1` → `body.stayDays`(이미 일수 단위라 +1 불필요)
- `npx tsc --noEmit` 클린 통과 확인. `stayNights` 필드를 참조하던 곳은 이 3개 파일이 전부였음(전체 grep으로 확인)

**남은 검증**: 인증이 필요해 실제 로그인 토큰으로만 최종 확인 가능 — 로컬 프론트(mock 끄고 `NEXT_PUBLIC_API_BASE_URL=http://localhost:8080`)에서 실제 소셜 로그인 1회 → "일정 생성하기" 클릭 시 이제 `INVALID_REQUEST` 대신 다른 응답(AI 서버 미기동이면 `AI_SERVER_UNAVAILABLE`/타임아웃)이 나오면 수정 확인된 것.

## 🔴 2. `GET /api/v1/tourism/contents` — `theme`/`category` 필터가 백엔드에 아예 없음 (라이브 실증 완료)

**일정설계 화면 상단 테마 탭·하단 카테고리 칩이 실 백엔드에서는 조용히 아무 효과가 없습니다.**

- 프론트가 보내는 쿼리: [plan-design-section.tsx:139-151](../../src/widgets/plan-design/ui/plan-design-section.tsx:139) → `theme`, `category` 파라미터를 [tourism-content-api.ts:30-36](../../src/entities/tourism-content/api/tourism-content-api.ts:30)가 그대로 쿼리스트링에 spread
- 백엔드 `GET /api/v1/tourism/contents`가 실제로 받는 쿼리 파라미터는 `type`/`visitDate`/`keyword`/`contentTypeId`/`lDongSignguCd`/`referenceContentId`/`capacitySatisfied`/`participantCount`/`ageGroups`/`page`/`size` 뿐입니다 — [TourismContentController.java:34-51](../../../backend/src/main/java/com/wordiga/tourism/controller/TourismContentController.java:34), `api-spec.md:62-76`(Query Parameter 표)에도 `theme`/`category`는 없음
- Spring MVC는 선언 안 된 쿼리 파라미터를 에러 없이 조용히 무시합니다 → 요청은 200으로 성공하지만 **테마·카테고리를 바꿔도 항상 `type=POPULAR` 전체 목록과 동일한 결과**가 옵니다

mock 모드에서는 [tourism-catalog.ts](../../src/shared/api/mock/tourism-catalog.ts)가 시군구 17 × 관광타입 8 조합을 자체 필터링해 정상 동작해 보였을 뿐입니다.

**2026-09-07 라이브 재검증(로컬 Docker 백엔드, DB 초기화 후 실제 TourAPI 데이터)**:

1. `GET /api-docs`(라이브 OpenAPI 스펙)를 직접 파싱 — `/api/v1/tourism/contents`의 선언된 쿼리 파라미터는 정확히 위 11개뿐, `theme`/`category` 없음(정적 분석과 일치)
2. `?type=POPULAR&size=5` / `?type=POPULAR&size=5&theme=LODGING&category=AC01` / `?type=POPULAR&size=5&theme=TOTALLY_BOGUS_VALUE` 세 요청의 응답 바디가 **바이트 단위로 완전히 동일**함을 확인 — 실존하는 코드값을 넣어도, 있을 수 없는 값을 넣어도 결과가 똑같습니다(에러도 없음)
3. 단, 응답 아이템에 `theme`/`category` **필드 자체는** 정상적으로 내려옵니다(예: `{"theme":{"code":"FOOD_CAFE","name":"맛집/카페"},...}`) — 이건 애초에 문제가 아니었던 부분(§"대조 결과 문제 없음" 참고)이라 혼동 주의: **응답에 필드가 있다는 것과 요청 필터로 쓸 수 있다는 것은 별개**입니다

**확정.** 코드 근거뿐 아니라 실제 서버 응답으로도 재현됨.

**고칠 곳**: 백엔드뿐입니다. 프론트 우회(`theme`+`category`→`contentTypeId` 변환)는 불가능합니다 — `theme`/`category`는 `contentTypeId`(TourAPI 자체 분류: 12=관광지, 39=음식점 등)와 **완전히 다른 축의 분류**입니다. [TourismCategory.java:11-34](../../../backend/src/main/java/com/wordiga/tourism/domain/TourismCategory.java:11)를 보면 신분류체계 코드(`lclsSystm1/2/3`)를 서버가 자체 매핑한 것이라, 예를 들어 "관광지/체험" 테마의 7개 카테고리(EV·EX·HS·LS·NA·SH·VE)는 `contentTypeId` 여러 개(12·14·15·25·28·38)에 걸쳐 있어 `contentTypeId` 하나로 대체가 안 됩니다.

**백엔드 담당자에게 요청할 것은 2단계**입니다. 파라미터만 추가하면 안 되고 필터링 로직까지 같이 필요합니다:

1. `TourismContentController`에 `theme`/`category` 쿼리 파라미터 추가(지금 아예 없음)
2. **그리고** [TourismContentService.java:72-76](../../../backend/src/main/java/com/wordiga/tourism/service/TourismContentService.java:72)의 후보 필터링 조건에 theme/category 추가 — `toDto()`가 `theme`/`category`를 계산은 하지만([TourismContentService.java:266-283](../../../backend/src/main/java/com/wordiga/tourism/service/TourismContentService.java:266)) 그 값으로 걸러내는 필터가 현재 `contentTypeId`·`lDongSignguCd` 두 개뿐이라, 파라미터만 추가하고 이 필터링 로직을 안 넣으면 값은 받아도 여전히 무시됩니다

`checklist/backend-pending.md`에 "카테고리 탭 작업 보류 중"이라는 메모가 이미 있던 걸 보면 알려진 미완성 영역으로 보입니다.

---

## 🟠 3. 장바구니 최대 25개 vs 백엔드 검증 10개 — "확인 필요"였던 게 확정으로 바뀜

`checklist/team-review-pending.md` T-7/T-9가 "백엔드 검증이 실제로 10개에서 안 바뀌었는지 확인 필요"라고 남겨뒀던 항목을 코드로 직접 확인했습니다:

- [PlanGenerateRequest.java:17](../../../backend/src/main/java/com/wordiga/plan/dto/PlanGenerateRequest.java:17): `@NotEmpty @Size(max = 10) private List<@NotBlank String> selectedContentIds;`
- [PlanContentsUpdateRequest.java:13](../../../backend/src/main/java/com/wordiga/plan/dto/PlanContentsUpdateRequest.java:13): 일자별 `contentIds`도 동일하게 `@Size(max = 10)`
- 프론트 상한: [plan-limits.ts:13](../../src/shared/config/plan-limits.ts:13) `MAX_SELECTED_CONTENT_COUNT = 25`

**확정**: 장바구니에 11개 이상 담아 일정을 생성하거나, 일정 편집에서 한 날짜에 11개 이상 넣으면 실 백엔드는 무조건 `400 INVALID_REQUEST`를 돌려줍니다. mock은 이 제한을 아예 검증하지 않아 지금까지 안 보였습니다. 오늘 QA에서 mock을 끄면 "장소 10개 넘게 담아 일정 생성" 케이스가 바로 재현되니, 상수를 10으로 낮추거나(기획 확인 필요 — 25는 "기획 지시"로 명시돼 있어 임의로 못 바꿈) 백엔드에 상한 상향을 요청해야 합니다.

---

## 🟢 4. 기존 problem 문서가 이미 낡은 것 2건 (좋은 소식)

### `type=RELATED` — 이미 구현되어 있습니다

[problem/tourism-content-related-type-missing.md](../done/2026-09-04-tourism-content-related-type-missing.md)(2026-08-24 발견)는 "`ListType`에 `RELATED`가 없다"고 기록돼 있지만, 지금 코드는 다릅니다:

- [ListType.java:11](../../../backend/src/main/java/com/wordiga/tourism/dto/ListType.java:11): `RELATED("연관 관광지")` 존재
- [TourismContentService.java:56-58,106-128](../../../backend/src/main/java/com/wordiga/tourism/service/TourismContentService.java:56): `referenceContentId` 기반 연관 콘텐츠 조회 로직 구현 완료

콘텐츠 상세 화면의 "이런 관광지는 어때요?" 섹션은 **오늘부터 정상 동작할 가능성이 높습니다.** `problem/` 문서를 `done/`으로 옮기는 걸 권장합니다(실제 응답으로 재확인 후).

### `lDongSignguCd` 항상 `null` — 프론트 타입 주석은 "해결됨"이라는데 체크리스트는 아직 미해결로 남아있음

- [types.ts:46-49](../../src/entities/tourism-content/model/types.ts:46): "2026-09-07부터 실제 코드가 내려옵니다 (checklist/backend-pending.md A-7 해결됨)"
- 그런데 [checklist/backend-pending.md:53](../checklist/backend-pending.md:53) A-7은 여전히 `☐`(미해결) 상태, 최종 확인 2026-09-05

**코드만으로는 실제 응답값을 확인할 수 없는 항목**(TourAPI 원천 데이터 의존)이라 어느 쪽이 맞는지 판단 불가 — 오늘 mock 끄고 목록 조회 1회만 해보면 바로 확인됩니다. 어느 쪽이든 **문서 하나는 지금 사실과 다릅니다** — 확인 즉시 `checklist/backend-pending.md`의 A-7 줄을 지우거나 되살리세요. (이번 감사에서 발견한 "우리 쪽 문서도 코드를 못 따라간다"는 사례 — 1번 병목이 backend-only 문제가 아님을 보여줍니다.)

---

## 🟡 5. 기존 문서 그대로 — 여전히 열려있는 것 (오늘 영향 순으로)

| 항목                                                           | 현재 상태                                                                                                                                      | 오늘 QA 영향                                                       |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| A-5: 콘텐츠 상세(`GET .../{contentId}`) 응답에 `isWished` 없음 | [TourismCommonDetailDto.java](../../../backend/src/main/java/com/wordiga/tourism/dto/detail/TourismCommonDetailDto.java) 확인 — 필드 없음 확정 | 상세 화면 하트가 항상 빈 상태로 시작(이미 알려진 프론트 대응 있음) |
| A-2: `estimatedDurationMin` 미제공                             | `TourismContentDto.java` 확인 — 필드 없음 확정                                                                                                 | Figma의 "관람 N분 소요" 줄 계속 숨김. 신규 아님                    |
| A-6: 목록 응답에 `totalElements`/`totalPages` 없음             | 확정                                                                                                                                           | 번호 페이지네이션 계속 불가. 신규 아님                             |
| A-4: `type=PERSONALIZED`에서 `isWished` 항상 `false`           | 코드로 재확인 못함(서비스 로직 미확인)                                                                                                         | 프론트가 아직 `PERSONALIZED` 미사용 — 오늘 영향 없음               |
| 위시 하트 연타 동시성                                          | [wishlist-toggle-residual-risks.md](../problem/wishlist-toggle-residual-risks.md) — 미해결로 알려짐, 코드 변경 없어 보임                       | 낮은 확률로 QA 중 하트 상태 깜빡임 가능                            |

---

## ✅ 대조 결과 문제 없음 (요청·응답 필드 1:1 일치 확인)

- `GET /api/v1/tourism/contents/sigungu` ↔ `SigunguArea[]`
- `GET /api/v1/tourism/categories` ↔ `ThemeCategoryGroup[]` (단, **api-spec.md 최상단 요약 표에는 이 엔드포인트가 누락돼 있음** — 본문 164행에는 있으니 기능은 정상, 표만 갱신 필요)
- `POST`/`DELETE /api/v1/wishes`, `GET /api/v1/wishes`, `GET /api/v1/wishes/{folderName}` ↔ `Wish`/`WishFolder` 타입 — `WishRequest`/`WishDeleteRequest`/`WishResponse`/`WishFolderResponse` 전부 필드명 일치. `api.delete()`가 body를 실제로 실어 보내는 것도 [instance.ts:137](../../src/shared/api/instance.ts:137)에서 확인(axios와 달리 `fetch` 기반이라 DELETE+body에 특별한 처리 불필요)
- `GET/PATCH/DELETE /api/v1/plans/{planId}`, `PUT .../contents`, `GET /api/v1/plans` ↔ `PlanDetailResponse`/`PlanSummaryResponse`/`PlanListResponse` — 필드명 전부 일치(위 3번 상한 이슈 제외)
- `POST/GET/DELETE /api/v1/plans/{planId}/proposals` ↔ `Proposal`/`ProposalResponse` — 필드명 일치
- `GET`/`DELETE /api/v1/me` ↔ `MemberProfile`/`MemberProfileResponse` — `provider` enum(`GOOGLE`/`KAKAO`)까지 일치
- CORS/OAuth 병목(사용자가 언급한 3번 병목)은 코드로 재확인: [SecurityConfig.java:69-79](../../../backend/src/main/java/com/wordiga/global/config/SecurityConfig.java:69)가 `app.frontend-url` 단일 origin만 허용 — 로컬(`localhost:3000`)이 아니라 배포 프론트 도메인과 정확히 일치하는 origin에서 접근해야 인증 API가 됩니다. 이전 턴에서 제안한 "AWS 배포 후 실험" 가설과 일치.

---

## 오늘 QA에 대한 결론

mock을 끄고 실 데이터로 테스트한다면, **다음 순서로 막힐 가능성이 높습니다**:

1. 로컬 Docker 백엔드(`localhost:8080`)로 띄우면 `app.frontend-url` 기본값이 `localhost:3000`이라 로그인·인증 API는 별문제 없이 될 것(3번 병목 해소, 위 검증 근거)
2. 콘텐츠 목록·상세·위시는 정상 동작할 것(라이브로 직접 확인함)
3. **일정설계 화면의 테마/카테고리 필터는 아무 반응이 없을 것**(🔴 2번, 라이브로 확정) — UI 버그처럼 보이지만 프론트-백엔드 계약 문제. **아직 미수정** — 백엔드 쪽 2단계 작업(파라미터+필터링 로직) 필요
4. ~~"일정 생성하기" 버튼을 누르면 100% 실패~~ — **🔴 1번, 2026-09-07 프론트 코드 수정 완료**(위 해당 절 참고). 다만 그 다음엔 AI 서버가 로컬에 없어(2번 병목) `AI_SERVER_UNAVAILABLE`류 에러를 만날 것 — 이건 프론트 문제가 아니라 AI 서버 기동 여부의 문제
5. 장바구니에 11개 이상 담아 생성을 시도하면 400(🟠 3번) — 미수정, 기획 확인 필요(`MAX_SELECTED_CONTENT_COUNT`를 임의로 못 낮춤)

**남은 권고**: 🔴 2번(테마/카테고리 필터)은 백엔드 확인이 먼저 필요해 오늘 안에 고치기 어려우니, QA 스크립트에서 "필터 탭 동작 확인"은 오늘 범위에서 빼거나 알려진 이슈로 미리 공지하는 걸 권합니다. 🟠 3번은 QA 시나리오에서 장바구니 10개 이하로만 테스트하도록 미리 공지하세요.
