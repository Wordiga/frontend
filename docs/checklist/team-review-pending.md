# 팀 회의에 올릴 항목 — 잠정 결정으로 진행 중인 것

- **작성·최종 확인**: 2026-09-05
- 여기 있는 항목은 **막혀 있지 않습니다.** 일정설계 화면 작업을 진행하려고 잠정으로
  정하고 코드에 반영한 것들이라, 팀에서 다른 결론이 나면 **해당 위치만 고치면 됩니다.**
- 각 항목에 "어디를 고치면 되는가"를 적어 둡니다. 회의에서 결론이 나면 그 줄을 지우고
  결정 내용을 [todo/schedule-design-page.md](../todo/schedule-design-page.md)에 반영하세요.

---

## ☐ T-1. 여행 시작일을 "해당 월 1일"로 고정한 것

검색바는 **월까지만** 받는데(`2026-08`) `POST /api/v1/plans/generate`는 `startDate`(`YYYY-MM-DD`)를
요구합니다. 그래서 해당 월 1일을 시작일로 씁니다.

- **잠정 결정**: 시작일 = 해당 월 1일. 콘텐츠 상세의 만족도 조회(`visitDate`)에 이미 쓰는 규칙과 맞췄습니다
- **재논의 지점**: 실제 워크숍은 보통 주중/주말이 정해져 있는데 매번 1일로 고정되면
  AI가 받는 요일·주차 정보가 실제와 달라집니다. 일정설계 화면에서 날짜를 다시 받을지,
  검색바 자체를 날짜 선택으로 바꿀지
- **고칠 곳**: `search-condition-mapper.ts`의 `PLAN_START_DAY_OF_MONTH` 상수 한 줄
  (날짜를 직접 받는 방향이면 `WorkshopSearchCondition`에 필드 추가)

## ☐ T-2. 참가 인원 범위가 UI와 API에서 다름 🔴

`api-spec.md` API 7 검증은 **10~50명**인데, 검색바는 **2명부터** 받고 상한이 없습니다.

| 입력      | 지금 동작                              | 결과         |
| --------- | -------------------------------------- | ------------ |
| 2~9명     | 그대로 전송                            | **400 오류** |
| 10~50명   | 그대로 전송                            | 정상         |
| 51명 이상 | `50`으로 낮춰 전송 (표기는 `50+` 유지) | 정상         |

- **잠정 결정(2026-09-05)**: 상한만 50으로 맞추고, **하한은 보정하지 않습니다.**
  2명을 조용히 10명으로 올리면 사용자가 입력한 것과 다른 인원으로 일정이 생성되므로,
  서버 오류로 드러나게 두는 편이 낫다고 봤습니다
- **재논의 지점**: 검색바 하한을 10으로 올릴지(= 워크숍 최소 인원을 10명으로 정의),
  아니면 백엔드 검증을 2명까지 낮출지. **둘 중 하나는 정해져야 2~9명 입력이 안 깨집니다**
- **고칠 곳**: `search-condition-mapper.ts`의 `MIN_PARTICIPANT_COUNT`/`MAX_PARTICIPANT_COUNT`,
  검색바는 [people-select-panel.tsx](../../src/widgets/workshop-search-bar/ui/people-select-panel.tsx)의
  `MIN_PEOPLE_COUNT`

## ☐ T-3. `50대 이상`을 `50S`,`60S`,`70S` 세 코드로 펼치는 것

백엔드 연령대 코드는 `10S`~`70S`인데 검색바 옵션은 `50대 이상` 하나입니다.

- **잠정 결정**: `50s-plus` → `50S`,`60S`,`70S` 세 개를 모두 전송
- **재논의 지점**: 세 코드를 다 보내면 연령 적합도가 50·60·70대 평균으로 희석됩니다.
  `50S` 하나만 보내는 편이 실제 참가자 분포에 가까울 수 있습니다. 어느 쪽이 만족도 계산에
  맞는지는 백엔드의 `ageFitScore` 산식을 봐야 판단됩니다
- **고칠 곳**: `search-condition-mapper.ts`의 `AGE_GROUP_CODES_BY_OPTION` 표 한 줄
  (한 옵션 → 여러 코드 구조라 다른 옵션이 늘어도 표만 고치면 됩니다)

## ☐ T-4. 성별 비율이 AI에 전달되지 않음 🔴

검색바는 "남성 많음 / 여성 많음 / 절반"을 받는데, **`POST /api/v1/plans/generate` 요청
본문에 성별 필드가 없습니다** (`api-spec.md` 941~952행). 반면 AI 연동 계약(1067행)에는
`gender_ratio`를 AI 서버로 넘긴다고 적혀 있습니다.

→ 백엔드가 성별 값을 받을 통로가 없어, **AI는 성별을 모른 채 일정을 만듭니다.**

- **잠정 결정(2026-09-05)**: **현재 백엔드 구현을 따릅니다** — 프론트는 `genderRatio`를 보내지 않습니다.
  검색바의 입력 UI는 그대로 두었습니다 (지우면 나중에 필드가 생겼을 때 되살려야 함)
- **재논의 지점**: 백엔드가 요청 본문에 성별 필드를 추가할 계획인지. 계획이 없다면
  검색바에서 성별 입력을 **빼는 게 맞습니다** — 지금은 사용자가 고른 값이 아무 데도 안 쓰입니다
- **고칠 곳**: 필드가 생기면 `GeneratePlanRequest`에 추가하고
  `WorkshopSearchCondition`에 `genderRatio`를 되살린 뒤 매퍼에 변환 규칙 추가.
  입력을 빼기로 하면 [people-select-panel.tsx](../../src/widgets/workshop-search-bar/ui/people-select-panel.tsx)와
  [options.ts](../../src/widgets/workshop-search-bar/model/options.ts)의 `GENDER_RATIO_OPTIONS`

## ☐ T-5. 목록 API가 총 개수를 주지 않아 번호 페이지네이션이 불가능

일정설계 화면은 페이지네이션 방식으로 정해졌는데,
`GET /api/v1/tourism/contents` 응답에는 `page`·`size`·`hasNext`만 있고 총 개수
(`totalElements`/`totalPages`)가 없습니다. **`1 2 3 … 12` 같은 번호 목록을 그릴 수 없습니다.**

기존 [wish-folder-detail-list.tsx](../../src/widgets/wish-folder-detail/ui/wish-folder-detail-list.tsx)는
전체를 한 번에 받아 클라이언트에서 잘라 쓰기 때문에 `pageCount`를 알 수 있었지만,
관광 콘텐츠 목록은 서버 페이지네이션이라 같은 방식을 쓸 수 없습니다.

- **선택지**: (1) 이전/다음 버튼만 (지금 API로 바로 가능) · (2) 백엔드에 총 개수 추가 요청 →
  [backend-pending.md](backend-pending.md) A-6 · (3) 무한스크롤로 변경
- **결정 전까지**: Figma 목업의 페이지네이션 형태를 보고 (1)로 가능한지 먼저 확인

## ☐ T-6. 지도 "이 지역에서 검색"을 비활성으로 둔 것

목록 API에 좌표·반경·영역 파라미터가 없어 지도 시야 기반 검색을 붙일 수 없습니다.

- **잠정 결정(2026-09-05)**: 목업대로 버튼 자리는 잡아두고 `disabled` 처리
- **재논의 지점**: 동작하지 않는 버튼을 노출하는 게 맞는지. 백엔드가 반경 검색을
  추가할 계획이 없다면 버튼을 지우고 지역 필터(시군구)만 남기는 편이 낫습니다
- **고칠 곳**: [plan-design-map.tsx](../../src/widgets/plan-design/ui/plan-design-map.tsx)의 비활성 버튼.
  반경 계산 코드는 `test/kakao-map-compare` 브랜치의 `map-area.ts`에 이미 있습니다

## ☐ T-7. 장바구니 최대 개수를 25개로 둔 것 (백엔드 문서는 10개)

기획 지시(2026-09-06)로 장바구니(`MAX_SELECTED_CONTENT_COUNT`) 상한을 **25개**로 구현했는데,
`api-spec.md` 1132행은 `POST /api/v1/plans/generate`의 `selectedContentIds`가 **"중복 없이
1~10개"**라고 적혀 있습니다.

- **잠정 결정(2026-09-06)**: 기획 지시대로 25를 그대로 둡니다. 백엔드 실제 검증이
  10개에서 안 바뀌었다면 11개 이상 담아 생성을 누른 사용자가 **400 오류**를 받습니다
- **재논의 지점**: `stale-backend-api-doc.md`와 같은 패턴(문서만 낡음)인지, 백엔드
  검증이 실제로 10개인지 확인 필요. 실제로 10개가 맞다면 상한을 10으로 되돌리거나
  백엔드에 25로 올려달라고 요청해야 합니다
- **고칠 곳**: `features/generate-plan/lib/search-condition-mapper.ts`의
  `MAX_SELECTED_CONTENT_COUNT` 상수 한 줄

## ☐ T-9. 일정생성 결과 화면 "장소 추가"의 8개/일·25개/총 상한도 T-7과 같은 25 사용

일정생성 결과 화면(`/plans/[planId]`) 편집 모드의 "장소 추가" 모달도 지시서 명시대로
하루 8개·전체 25개 상한을 그대로 구현했습니다(`use-plan-edit.ts`의
`MAX_CONTENTS_PER_DAY`/`MAX_SELECTED_CONTENT_COUNT`). 후자는 T-7과 **같은 상수를
재사용**하므로, T-7에서 25를 다른 값으로 바꾸면 이 화면의 상한도 같이 바뀝니다 —
별도 상수가 아니라 이 항목은 T-7 결정을 그대로 따라갑니다.

- **재논의 지점**: T-7과 동일 (백엔드 `PUT /plans/{id}/contents` 실제 검증이 api-spec.md
  11 "총 1~10개"에서 안 바뀌었다면 11개 이상 담긴 일정을 저장할 때 400 오류)
- **고칠 곳**: T-7과 같은 `MAX_SELECTED_CONTENT_COUNT` 상수 한 줄. 하루 8개 상한은
  지시서에 명시된 값이라 별도 재논의 대상이 아닙니다
- **관련 코드**: [use-plan-edit.ts](../../src/widgets/plan-detail/model/use-plan-edit.ts)

## ☐ T-10. AI 제안서 "PDF 형식으로 저장하기" — 백엔드에 PDF 변환 결과물이 없음

일정생성 결과 화면(`/plans/[planId]`) AI 제안서 다운로드 버튼을 Figma대로(node-id=1761-17146)
"PDF 형식으로 저장하기"/"DOCX 형식으로 저장하기" 두 옵션이 있는 드롭다운으로 만들었지만,
백엔드 `Proposal` 응답(api-spec.md)은 DOCX `downloadUrl` 하나만 주고 PDF 변환 결과물은
없습니다. `plan-detail-title-menu.tsx`의 "이미지로 저장하기"/"파일로 저장하기"와 같은 이유로
스펙에 없는 변환을 임의로 만들지 않고, 실제 백엔드 모드에서는 "PDF 형식으로 저장하기"를
비활성 placeholder로 남겨뒀습니다("DOCX 형식으로 저장하기"만 동작). 목 모드는 반대로
`jsPDF` 자리표시자가 PDF만 있어 "PDF 형식으로 저장하기"만 동작하고 "DOCX 형식으로
저장하기"가 비활성입니다.

- **재논의 지점**: 백엔드가 PDF 변환도 내려줄지(별도 `pdfDownloadUrl` 필드 추가 등),
  아니면 프론트에서 클라이언트 변환(예: 이미 그린 `docx-preview` DOM을 `html2canvas`+
  `jsPDF`로 래스터화)을 할지 결정 필요. 후자는 새 의존성(`html2canvas`)과 페이지별
  스타일 깨짐 리스크가 있어 백엔드 지원을 먼저 요청하는 쪽을 권장합니다
- **고칠 곳**: `plan-detail-proposal-viewer.tsx`의 다운로드 드롭다운 두 `DropdownMenuItem`
  중 "PDF 형식으로 저장하기" 항목
- **관련 코드**: [plan-detail-proposal-viewer.tsx](../../src/widgets/plan-detail/ui/plan-detail-proposal-viewer.tsx)
