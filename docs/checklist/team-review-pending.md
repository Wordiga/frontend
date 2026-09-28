# 팀 회의에 올릴 항목 — 잠정 결정으로 진행 중인 것

- **작성·최종 확인**: 2026-09-05
- 여기 있는 항목은 **막혀 있지 않습니다.** 일정설계 화면 작업을 진행하려고 잠정으로
  정하고 코드에 반영한 것들이라, 팀에서 다른 결론이 나면 **해당 위치만 고치면 됩니다.**
- 각 항목에 "어디를 고치면 되는가"를 적어 둡니다. 회의에서 결론이 나면 그 줄을 지우고
  결정 내용을 [todo/schedule-design-page.md](../todo/schedule-design-page.md)에 반영하세요.

---

## ~~T-1. 여행 시작일을 "해당 월 1일"로 고정한 것~~ — 논의 자체가 무의미해짐 (2026-09-12)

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

## ~~T-2. 참가 인원 범위가 UI와 API에서 다름~~ — 해결됨 (2026-09-13)

`api-spec.md` API 7 검증은 **10~50명**인데, 검색바는 기존에 **2명부터** 받고 있어
2~9명 입력이 `INVALID_REQUEST`(400)가 되는 문제가 있었습니다.

**최종 결정**: 검색바 하한을 **10명**으로 올리고, 기본값도 **10명**으로 설정했습니다
(워크숍 최소 인원을 10명으로 정의). 상한(50명)은 기존과 동일.

- **고친 곳**: [workshop-search-store.ts](../../src/entities/plan-draft/model/workshop-search-store.ts)의
  `MIN_PEOPLE_COUNT`(2→10)와 `peopleCount` 초기값(null→10),
  [people-select-panel.tsx](../../src/widgets/workshop-search-bar/ui/people-select-panel.tsx)의
  안내 문구, `search-condition-mapper.ts`의 `MIN_PARTICIPANT_COUNT` 적용(하한 방어 로직 추가)

## ☐ T-3. `50대 이상`을 `50S`,`60S`,`70S` 세 코드로 펼치는 것

백엔드 연령대 코드는 `10S`~`70S`인데 검색바 옵션은 `50대 이상` 하나입니다.

- **잠정 결정**: `50s-plus` → `50S`,`60S`,`70S` 세 개를 모두 전송
- **재논의 지점**: 세 코드를 다 보내면 연령 적합도가 50·60·70대 평균으로 희석됩니다.
  `50S` 하나만 보내는 편이 실제 참가자 분포에 가까울 수 있습니다. 어느 쪽이 만족도 계산에
  맞는지는 백엔드의 `ageFitScore` 산식을 봐야 판단됩니다
- **고칠 곳**: `search-condition-mapper.ts`의 `AGE_GROUP_CODES_BY_OPTION` 표 한 줄
  (한 옵션 → 여러 코드 구조라 다른 옵션이 늘어도 표만 고치면 됩니다)

## ~~T-4. 성별 비율이 AI에 전달되지 않음~~ — 최종 결정 (2026-09-13)

검색바는 "남성 많음 / 여성 많음 / 절반"을 받는데, **`POST /api/v1/plans/generate` 요청
본문에 성별 필드가 없습니다** (`api-spec.md` 941~952행). 반면 AI 연동 계약(1067행)에는
`gender_ratio`를 AI 서버로 넘긴다고 적혀 있습니다.

→ 백엔드가 성별 값을 받을 통로가 없어, **AI는 성별을 모른 채 일정을 만듭니다.**

**최종 결정**: 성별은 보내지 않습니다. 검색바 입력 UI는 그대로 유지 — 나중에 백엔드
요청 본문에 성별 필드가 생기면 되살립니다. `app/(routes)/plan/page.tsx`의
`searchCondition` 조립부에 이 결정을 명시하는 주석을 남겨뒀습니다.

- **되살릴 곳**: 필드가 생기면 `GeneratePlanRequest`에 추가하고
  `WorkshopSearchCondition`에 `genderRatio`를 되살린 뒤 매퍼에 변환 규칙 추가

## ~~T-5. 목록 API가 총 개수를 주지 않아 번호 페이지네이션이 불가능~~ — 해결됨 (2026-09-12)

`GET /api/v1/tourism/contents` 응답에 `totalCount`/`totalPages`가 추가됐습니다
([backend-pending.md](backend-pending.md) A-6,
[issue/2026-09-12-backend-api-sync.md](../issue/2026-09-12-backend-api-sync.md) 2번).
`1 2 3 … 12`식 번호 페이지네이션을 이제 그대로 구현할 수 있습니다 — 아직 프론트
코드는 미반영(화면 자체가 이 필드를 안 읽음). 일정설계 화면 페이지네이션 UI 붙일 때
`totalPages`로 번호 목록을 그리세요.

## ☐ T-6. 지도 "이 지역에서 검색"을 비활성으로 둔 것

목록 API에 좌표·반경·영역 파라미터가 없어 지도 시야 기반 검색을 붙일 수 없습니다.

- **잠정 결정(2026-09-05)**: 목업대로 버튼 자리는 잡아두고 `disabled` 처리
- **재논의 지점**: 동작하지 않는 버튼을 노출하는 게 맞는지. 백엔드가 반경 검색을
  추가할 계획이 없다면 버튼을 지우고 지역 필터(시군구)만 남기는 편이 낫습니다
- **고칠 곳**: [plan-design-map.tsx](../../src/widgets/plan-design/ui/plan-design-map.tsx)의 비활성 버튼.
  반경 계산 코드는 `test/kakao-map-compare` 브랜치의 `map-area.ts`에 이미 있습니다

## ~~T-7. 장바구니 최대 개수를 25개로 둔 것 (백엔드 문서는 10개)~~ — 해결됨 (2026-09-13)

기획 지시(2026-09-06)로 장바구니(`MAX_SELECTED_CONTENT_COUNT`) 상한을 25개로 구현했었는데,
`api-spec.md` 1132행은 `POST /api/v1/plans/generate`의 `selectedContentIds`가 **"중복 없이
1~10개"**라고 적혀 있어 어긋났습니다.

**최종 결정**: `api-spec.md` 기준대로 **10개**로 확정하고, 상한에 도달하면 안내 문구를
보여주도록 했습니다(디자이너 UI 전달 전까지 임시 구현).

- **고친 곳**: [plan-limits.ts](../../src/entities/plan-draft/model/plan-limits.ts)의
  `MAX_SELECTED_CONTENT_COUNT`(25→10)

## ~~T-9. 일정생성 결과 화면 "장소 추가"의 8개/일·25개/총 상한도 T-7과 같은 25 사용~~ — 해결됨 (2026-09-13)

일정생성 결과 화면(`/plans/[planId]`) 편집 모드의 "장소 추가" 모달도 T-7과 **같은 상수**
(`MAX_SELECTED_CONTENT_COUNT`)를 재사용하므로 T-7 해결로 자동으로 10개가 됐습니다.
이 모달은 기존에 상한 도달 시 행이 `disabled`될 뿐 안내 문구가 없었는데, T-7과 같은
스타일의 안내 문구를 추가했습니다. 하루 8개 상한(`MAX_CONTENTS_PER_DAY`)은 지시서에
명시된 값이라 이번 변경 대상이 아닙니다.

- **고친 곳**: [plan-detail-add-content-modal.tsx](../../src/widgets/plan-detail/ui/plan-detail-add-content-modal.tsx)
- **관련 코드**: [use-plan-edit.ts](../../src/widgets/plan-detail/model/use-plan-edit.ts)

## ~~T-10. AI 제안서 "PDF 형식으로 저장하기" — 백엔드에 PDF 변환 결과물이 없음~~ — 해결됨 (2026-09-12)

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
