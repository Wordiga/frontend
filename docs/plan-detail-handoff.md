# 일정생성 결과 화면(`/plans/[planId]`) — 작업 인수인계

- **작성**: 2026-09-07 · **최종 갱신**: 2026-09-21 (9/20~21 작업분 §11 추가, 문서 전반 날짜 정정)
- **브랜치**: 전부 `develop`에 머지·푸시된 상태(`d649da4`, 2026-09-21). 작업은 기능별
  단기 브랜치(`feat/...`, `fix/...`)를 파서 `develop`에 머지하는 식으로 진행 중
- **원본 지시서**: `일정생성 페이지 작업.txt` (Figma 노드 20여 개로 화면 지정)
- **다음 작업**: 지시서의 전체 phase와 QA 라운드는 완료. 지금은 (1) 기획이 주는 Figma
  단위 추가 지시 반영, (2) 백엔드 계약 변경 추종이 반복되는 단계입니다 — 가장 최근
  라운드는 §11, 백엔드 PR #54 반영 기록은 §12(2026-09-21 전부 반영 완료)입니다. 다음
  작업이 오면 §12 아래에 이어서 적으세요. 백엔드에 물어볼 것·배포 대기 중인 것은
  `docs/checklist/backend-pending.md`(2026-09-29 A-18 축제 기간·A-19 장소추가 만족도 추가)
- **미적용 잔여물(보류 중)**: `git stash@{0}` "담고 있던 일정 로직"(2026-09-20) — 메인
  "최근 담고 있던 일정" 배너가 메인 검색바 입력을 직접 구독해 입력 즉시 문구가 바뀌는
  문제를, `/plan`이 갱신하는 `lastSearchSnapshot`으로 분리하는 WIP. 적용 여부는 사용자
  결정 대기(2026-09-21 "보류"). 그 뒤 해당 4개 파일이 안 바뀌어 충돌 없이 적용 가능

이 문서 하나만 읽고 이어받을 수 있게 썼습니다. 세부는 링크를 따라가세요.

---

## 0. 이 작업 왜 하는지

`/plan`(일정설계) 장바구니의 "이대로 일정 생성하기"를 누르면 이동할 결과 화면입니다.
`docs/checklist/planning-design-pending.md` B-15와 `docs/todo/ai-plan-proposal-frontend.md`에
"다음 작업"으로 예정돼 있었습니다. 백엔드 `/api/v1/plans/*` API(api-spec.md 7~15)는 이미
전부 구현돼 있어 프론트 작업만 남아 있었습니다.

## 1. Figma 접근 — MCP 한도 걸리면 브라우저로 직접 보면 됩니다

이 작업 도중 **Figma MCP가 Starter 플랜 호출 한도에 도달**해 `get_metadata`/
`get_design_context` 호출이 막힌 적이 있습니다. **해결책**: Figma 파일 링크를 Browser
도구로 그냥 열면 됩니다(`https://www.figma.com/design/{fileKey}/Wordiga?node-id={id}`처럼
파일명 슬러그는 아무 문자열이어도 리다이렉트됩니다) — 비로그인 상태로도 뷰어 권한의 파일은
캔버스가 그대로 보이고, MCP 호출 한도와 무관합니다. 다만 편집·댓글·정확한 spacing/color
인스펙터 값은 못 봅니다(로그인 필요) — 스크린샷으로 레이아웃·문구·상태 분기를 읽는 용도로
충분합니다. 페이지 로드가 느려(3~5초) `wait` 후 스크린샷하세요.

## 2. 지금까지 만든 것 (전체 Phase 완료, 2026-09-07)

### 라우트 · 위젯

- `/plans/[planId]` — 일정생성 결과 화면 ([page.tsx](<../src/app/(routes)/plans/[planId]/page.tsx>)), `AuthGuard`로 감쌈
- `entities/plan` — 신설 슬라이스. `model/types.ts`(`PlanDetailResponse`/`PlanSummary`/
  `Proposal` 등 api-spec.md 7~15 응답 전부), `api/plan-api.ts`(목 모드 분기 포함),
  `api/plan-queries.ts`(쿼리 키 팩토리 + hooks), `api/plan-mock.ts`(구 `shared/api/mock/future-plans-mock.ts`를
  이관 — 그 파일은 삭제함)
- `widgets/plan-detail` — 결과 화면 위젯
  - `plan-detail-section.tsx` — 데이터 로딩(`usePlan`)·스켈레톤·에러 상태·레이아웃 조립·
    지도/AI제안서 탭 상태·좌우 칸 비율(아래 "확정한 것" 참고)
  - `plan-detail-header.tsx` — 제목·기간·인원·장소 수·예상비용·숙소 줄 + 인라인 제목 수정.
    Phase 2b: `sticky top-16`으로 전역 헤더 바로 아래 고정되고, 그 아래로 스크롤하면
    기간·비용·숙소 줄을 접어 제목+버튼 한 줄만 남김(아래 "확정한 것" 참고)
  - `plan-detail-title-menu.tsx` — 타이틀 옆 미트볼 드롭다운(이름 수정하기만 동작,
    이미지/파일로 저장하기는 비활성 placeholder — 아래 "확정한 것" 참고)
  - `plan-detail-day-list.tsx` / `-card.tsx` / `-time-card.tsx` — 일자별 카드(4 states
    전부 데이터값 기반으로 분기, `-card.tsx` 상단 docstring 참고)·이동시간
  - `plan-detail-map.tsx` — 숫자 마커 지도. 포커싱된 일자는 진하게+점선 경로,
    나머지는 흐리게. 드래그 시 "지도 되돌리기" 버튼(아래 "확정한 것"의 Figma 이탈
    사항 필독 — 좁은 줌인은 포기했습니다)
  - `plan-detail-view-tabs.tsx` — "지도 보기"/"AI 제안서 보기" 탭(제안서 0개면 후자 비활성)
  - `plan-detail-proposal-viewer.tsx` — Phase 9 AI 제안서 DOCX 뷰어. `docx-preview`로
    `previewUrl`(presigned S3, `fetch`로 직접 받음)을 페이지 단위 `<section>`으로
    렌더링하고 "이전/다음" 버튼으로 그 section들 사이를 스크롤 이동시켜 페이지네이션을
    구현. 하단 "다운로드"는 `downloadUrl`을 여는 `<a download>`(아래 "확정한 것" 참고)
  - `model/plan-detail-helpers.ts` — 기간·비용·숙소 계산 순수 함수
  - `model/use-active-day.ts` — 스크롤에 따라 상단에 걸린 일자를 추적(지도 포커싱용).
    `IntersectionObserver` 밴드 방식 대신 "기준선(120px)보다 위에 있는 heading 중
    가장 아래"를 직접 계산 — 콘텐츠 적은 마지막 일자가 문서 길이 부족으로 밴드까지
    스크롤을 못 해 영영 활성화 안 되는 문제를 피하기 위함(직접 겪음)
  - `plan-detail-edit-header.tsx` / `-edit-card.tsx` / `-edit-footer.tsx` —
    편집 모드 뼈대. `model/use-plan-edit.ts`가 상태(선택·삭제·순서·dirty 추적)와
    `PUT .../contents` 저장을 담당. 편집 헤더도 Phase 2b에서 `sticky top-16` 적용
    (한 줄짜리라 접을 내용은 없음)
  - `plan-detail-edit-days.tsx` / `-edit-sortable-card.tsx` — Phase 7 드래그 순서 변경.
    `@dnd-kit/core`+`@dnd-kit/sortable`로 일자별 `SortableContext`를 나란히 두고,
    `DndContext` 하나로 묶어 카드가 다른 일자로도 넘어가게 함(멀티 컨테이너 정렬).
    `plan-detail-edit-day-list.tsx`(Phase 6에 만든 정적 리스트)는 이 파일이 완전히
    대체해 삭제함
  - `plan-detail-add-content-modal.tsx` / `-add-content-row.tsx` — Phase 8 "장소 추가"/
    "숙소 변경" 모달. 키워드 검색(또는 기본 인기순) 목록 + 사이드 상세 화면 진입.
    `use-plan-edit.ts`의 `addContent`/`replaceAccommodation`/`isAddContentFull`이
    실제 로직(1일차부터 채우기, 8·25개 상한, 숙소는 전 일자 동시 교체)을 담당
  - `plan-detail-content-detail-modal.tsx` — "장소 추가" 모달에서 관광지를 클릭하면
    뜨는 상세 화면. 지시서 100행 "그대로 가져와 사용" 지시대로 `/plan` 장바구니
    상세 모달과 같은 화면을 재사용 — 아래 "확정한 것"의 FSD 리팩터링 참고
- `docx-preview`(신규 npm 의존성, `pnpm add docx-preview`) — Phase 9 AI 제안서 뷰어가
  DOCX를 브라우저에서 직접 렌더링하는 데 씀(MIT 라이선스)
- `entities/tourism-content/ui/tourism-content-detail-panel.tsx` (+ `-detail-gallery.tsx`
  `-detail-info.tsx` `-fit-score.tsx`) — 관광 콘텐츠 상세 화면 공통 뼈대. 원래
  `widgets/plan-design/ui/plan-design-detail-modal.tsx` 안에 있던 코드를 옮김 — 아래
  "확정한 것" 참고
- `shared/ui/dropdown-menu.tsx`, `shared/ui/checkbox.tsx` — 신규 shadcn 프리미티브
  (`npx shadcn add dropdown-menu`/`checkbox`). **둘 다 생성된 파일이 `cn` npm
  패키지를 import했는데 프로젝트 커스텀 `cn`(타이포그래피 클래스 충돌 방지,
  `shared/lib/utils.ts`)과 다른 것이라 `@/shared/lib/utils`로 고쳐 쓰고 `cn` 패키지는
  그때마다 제거했습니다** — shadcn 컴포넌트를 추가할 때마다 매번 재발하니 생성된
  import를 항상 확인하세요

### 기존 코드 변경

- `features/generate-plan/model/types.ts` — 응답 타입(`EstimatedBudget`/`PlanContent`/
  `PlanDay`/`GeneratePlanResponse`)을 `entities/plan`으로 이관, 여기서는 re-export만 함
- `entities/plan-draft/model/plan-cart-store.ts`(2026-09-07 `widgets/plan-design` → `entities/tourism-content`, 2026-09-28 `entities/plan-draft`로 이동) — `clearAll()` 추가
- `widgets/plan-design/ui/plan-cart-drawer.tsx` — 생성 성공 시 장바구니를 비우고
  `/plans/{planId}`로 이동(B-15 해결). drawer 안 "생성되었습니다" 안내 UI는 제거함
- `entities/plan/api/plan-queries.ts`의 `useCreateProposal` — Phase 9에서 성공 시
  `invalidateQueries` 대신 `setQueryData`로 새 제안서를 캐시 맨 앞에 바로 끼워 넣도록
  변경(아래 "확정한 것" 참고)

### 확정한 것 (근거 포함)

- **라우트 경로**: `GET /api/v1/plans/{planId}`를 그대로 써서 `/plans/[planId]`. "내 일정
  목록" 화면이 생기면 같은 상세 라우트를 재사용할 계획
- **헤더 "내 일정" 버튼**: 이번 범위 아님(목록 화면이 없어 연결할 곳이 없음). 결과 화면은
  장바구니에서만 진입
- **DOCX 바이너리 응답 지원 불필요로 정정**: `docs/todo/ai-plan-proposal-frontend.md`가
  이전에 "instance.ts에 blob 옵션 필요"라고 적었지만, 제안서 API 응답은 JSON이고
  DOCX는 그 안의 presigned S3 URL로 직접 받으면 됩니다 → 문서 정정 완료
- **일정 카드 4 states는 별도 state prop 없이 데이터값만으로 분기**: Figma를 실제로 열어보니
  "default"는 `startTime`이 없는 경우, "error"는 `estimatedCost === null`인 경우를 뜻했습니다
  (편집으로 순서·일자가 바뀐 직후처럼 값을 아직 모르는 콘텐츠). 자세한 근거는
  `plan-detail-card.tsx` docstring
- **"이미지로 저장하기"/"파일로 저장하기"는 비활성 placeholder로 둠**: 대응하는 백엔드 API가
  없고 무엇을(전체 일정 캡처? 어떤 파일 형식?) 저장하는지 지시서에 없어 임의로 구현하지
  않았습니다 → `docs/checklist/planning-design-pending.md`에 새 항목으로 기록
- **우측 패널에 "지도 보기"/"AI 제안서 보기" 탭 껍데기 추가**: Figma에 있던 걸 발견해 Phase 2
  레이아웃에 반영. 제안서가 0개면 후자를 비활성화(Figma "AI 제안서 생성 전" 상태)
- **지도 일자 포커싱은 Figma처럼 좁게 줌인하지 않고, 항상 전체 마커가 보이는 범위로 고정**:
  카카오맵 `CustomOverlay`를 직접 붙여보니, 특정 일자로 좁게 `setBounds`하면 **그 범위
  밖에 있는 다른 일자의 마커가 DOM에 아예 붙지 않습니다**(넓게 되돌려도 재생성 안 됨 —
  여러 지역에 걸친 다일정으로 실제로 재현·확인). "다른 일자 마커를 흐리게 계속 보여준다"는
  요구사항과 정면 충돌해서, 줌은 전체 마커 범위로 고정하고 포커싱은 마커 색(진하게/흐리게)
  - 점선 경로로만 표현합니다. 상세 근거는 `plan-detail-map.tsx` 상단 docstring
- **편집 모드 진입 버튼은 헤더의 "AI 제안서 생성" 옆 "편집" 버튼**(연필 아이콘, `secondary`
  variant): Figma 메인 뷰 헤더를 다시 스크린샷으로 확인해서 찾음(처음엔 미트볼 패널이나
  일자별 버튼으로 착각할 뻔함)
- **편집 모드 삭제는 `${dayNumber}-${contentId}`를 선택 키로 씀**: 같은 콘텐츠(주로 숙소)가
  여러 일자에 반복 배치될 수 있어(api-spec.md 11) `contentId`만으로는 어느 일자의 항목을
  선택했는지 구분이 안 됩니다
- **편집 완료 저장 시 `sequence` 재계산은 백엔드(목 포함)가 담당**: 프론트는 삭제 후 남은
  배열 순서 그대로 `contentIds`만 보내고, 응답으로 돌아오는 `sequence`·시간 필드를 그대로
  반영합니다(직접 재계산하지 않음) — api-spec.md 11 "처리 기준"과 일치
- **"장소 추가" 버튼은 편집 모드에서도 비활성 placeholder로 둠**: 장소 추가 모달(Phase 8)이
  아직 없어 지금 활성화하면 눌러도 반응이 없어 혼란만 줍니다
- **드래그 순서 변경은 `onDragOver`(다른 일자로 이동)와 `onDragEnd`(같은 일자 내부 최종
  정렬)를 분리 처리**: 카드가 밀리는 실시간 미리보기를 다른 일자로 옮길 때도 보여줘야 해서,
  일자 간 이동은 `onDragOver`에서 즉시 배열을 옮기고 같은 일자 내부 재정렬만 `onDragEnd`의
  `arrayMove`에 맡깁니다. 8개/일 상한은 `onDragOver`에서 대상 일자가 이미 꽉 찼으면 이동
  자체를 막는 방식으로 구현(`plan-detail-edit-days.tsx`)
- **콘텐츠가 0개인 일자는 `useDroppable`로 별도 드롭존을 둠**: `SortableContext`의
  `items`는 카드가 있어야 `useSortable`을 호출할 대상이 생기는데, 빈 일자는 카드 자체가
  없어 드롭할 자리가 안 생깁니다. `EmptyDayDropZone`(`plan-detail-edit-days.tsx`)이 그
  빈 자리를 담당
- **Browser 도구의 `left_click_drag`는 dnd-kit 드래그를 못 일으킴**: 네이티브 텍스트
  선택만 발생하고 dnd-kit의 `PointerSensor`가 반응하지 않았습니다. 검증은
  `javascript_tool`로 `pointerdown`→`pointermove`(여러 스텝)→`pointerup` 합성 이벤트를
  순서대로 쏴서 진행했고, 실제 사용자의 마우스 드래그는 정상 동작(합성 이벤트 테스트
  특유의 제약일 뿐)합니다. 다음에 드래그 관련 버그를 다시 테스트할 일이 있으면 이 방법을
  재사용하세요
- **⚠️ 관광 콘텐츠 상세 모달을 `entities/tourism-content/ui/`로 옮김(FSD 리팩터링)**:
  지시서 100행이 "장소 추가 모달에서 관광지 클릭 시 `/plan` 페이지 상세 모달을 그대로
  가져와 사용"이라고 명시하는데, `widgets/plan-design`과 `widgets/plan-detail`은 같은
  `widgets` 레이어의 다른 슬라이스라 서로 import할 수 없습니다(`eslint-plugin-boundaries`,
  CLAUDE.md "FSD architecture"). 그래서 화면 뼈대(갤러리·상세정보·적합도 박스·헤더/CTA
  reveal 애니메이션)를 `entities/tourism-content/ui/tourism-content-detail-panel.tsx`로
  옮기고, CTA 버튼과 위시리스트 버튼만 `actionSlot`/`wishlistSlot` prop으로 주입받게
  일반화했습니다. 두 화면은 각각 얇은 래퍼만 둡니다 —
  `widgets/plan-design/ui/plan-design-detail-modal.tsx`(장바구니 담기 로직)와
  `widgets/plan-detail/ui/plan-detail-content-detail-modal.tsx`(일자별 추가 로직). 함께
  옮긴 `plan-design-detail-gallery.tsx`/`-detail-info.tsx`/`-fit-score.tsx`도
  `entities/tourism-content/ui/tourism-content-detail-gallery.tsx` 등으로 이름을
  바꿨습니다(원래 이름의 "plan-design" 접두어가 더 이상 맞지 않아서). 다음에 또 다른
  화면이 이 상세 모달을 재사용해야 하면 그 화면의 CTA만 추가로 얇은 래퍼를 만들면 됩니다
- **"일정에 장소 담기" 일자별 8개 상한(`MAX_CONTENTS_PER_DAY`, `entities/plan/model/plan-limits.ts`; 총 25개 상한은 PR #51로 제거) 로직은 `use-plan-edit.ts`의 `addContent`/
  `isAddContentFull`에 있고, 목록 행의 "담기" 버튼과 상세 모달의 CTA가 똑같이 씀**:
  지시서는 "버튼 문구가... 로 표시. 해당 변경사항은 기존 모달에 적용함"이라고 상세
  모달 쪽만 명시하지만, 목록 행에도 같은 "담기" 버튼이 있어 일관성을 위해 똑같은
  상한/문구를 그대로 적용했습니다 — 목록 행은 버튼 텍스트를 바꾸지 않고 비활성화만
  합니다(한 화면에 긴 문구가 여러 번 반복되는 걸 피하려고), 상세 모달만 긴 문구로
  바뀝니다
- **숙소 변경은 같은 `contentId`가 나오는 모든 일자에서 동시에 교체**: api-spec.md 11
  "서로 다른 날짜에는 동일 숙소 등 같은 콘텐츠를 다시 배치할 수 있습니다"에 따라
  `replaceAccommodation`이 `editDays` 전체를 순회하며 이전 숙소 `contentId`가 나오는
  자리를 전부 새 숙소로 바꿉니다(`use-plan-edit.ts`)
- **"숙소 변경" 트리거는 편집 모드의 숙소 카드에 새로 추가한 "변경" 버튼**: Figma에서
  이 버튼의 위치를 특정할 수 없어(모달 내용만 확보, 트리거 자체의 스크린샷은 없음)
  체크박스가 비활성인 숙소 카드에 드래그 손잡이 옆 "변경" 텍스트 버튼을 추가하는 것으로
  임의로 정했습니다(`plan-detail-edit-card.tsx`) — 실제 위치가 다르면 이 버튼만 옮기면
  됩니다
- **새로 담은 장소는 `estimatedCost`/`startTime` 등을 전부 `null`로 둠**: 서버가 "편집
  완료" 저장 시 재계산하므로, 로컬 상태에서는 이미 만들어둔 "값을 아직 모르는" 카드
  상태(Phase 3 "확정한 것" 참고)를 그대로 재사용합니다(`toPlaceholderContent`,
  `use-plan-edit.ts`) — 새 컴포넌트나 로딩 상태를 따로 만들지 않았습니다
- **"장소 추가" 모달의 검색은 지역/테마 필터 없이 키워드만**: Figma 모달 UI에 검색창만
  있고 지역/테마 탭이 없어 `/plan` 화면과 달리 필터 없이 키워드 검색(비어 있으면
  인기순 기본 목록)만 구현했습니다. 만족도 계산 기준(`visitDate`/`participantCount`)은
  일정의 `startDate`/`participantCount`를 그대로 넘깁니다 — `ageGroups`는 일정에
  저장돼 있지 않아 넘기지 않습니다(만족도가 연령대 미반영 기준으로만 계산됨, 근소한
  오차)
- **좌우 칸 비율을 Figma Overview 실측대로 정정(Phase 2b)**: 원래 좌측(목록) `flex-1`
  - 우측(지도) 고정 `w-[512px]`였는데, Figma Overview(node-id=1649-11921, "일정 생성
    (좌측 fixed)")를 1280px 프레임 기준으로 실측하니 좌측 목록이 약 467px **고정폭**이고
    지도가 남은 폭(약 813px)을 채우는 정반대 구조였습니다(프레임 이름 자체가 "좌측
    fixed"). `plan-detail-section.tsx`에서 좌측을 `w-[468px] shrink-0`으로, 우측 지도를
    `flex-1`로 바꿨습니다. 당일치기(`isDayTrip`, 지도 없음)일 때는 좌측을 그대로
    `flex-1`로 둬 전체 폭을 씁니다. 로그인 없이 본 화면이라 정확한 px 값은 아니고 스크린샷
    실측치입니다 — 오차가 크게 느껴지면 `468`만 조정하면 됩니다
- **헤더 스크롤 고정(Phase 2b)은 `IntersectionObserver`(`useIsOutOfView`) 대신 rAF
  스크롤 리스너로 구현**: 애초 계획은 `use-is-out-of-view.ts` + `tourism-content-
detail-header.tsx`의 `collapsed` prop 패턴을 그대로 따르는 거였는데, 그 컴포넌트가
  이미 "센티널이 sticky 요소 자신이면 한 번 고정된 뒤로 뷰포트 기준 위치가 얼어붙어
  더 이상 안 바뀐다"는 이유로 `IntersectionObserver`를 버리고 스크롤 리스너로 바꾼
  전례가 있었고(그 파일 자체의 주석 참고), 우리 헤더도 정확히 같은 구조(센티널 후보가
  sticky 컨테이너 자신)라 처음부터 `tourism-content-detail-section.tsx`와 같은
  rAF 스로틀 `window.scrollY > 64`(전역 헤더 높이) 방식을 그대로 썼습니다
  (`plan-detail-header.tsx`). `useIsOutOfView`는 건드리지 않았습니다
- **헤더가 sticky가 되면서 좌측 칸의 `px-10` 바깥 여백을 `-mx-10` + 넓힌 `width`로
  다시 채움**: sticky 헤더는 배경이 흰색이어야 뒤로 스크롤되는 카드가 비쳐 보이지
  않는데, 부모의 `px-10` 안쪽에만 배경을 칠하면 좌우 40px씩 여백이 비어 보입니다.
  `-mx-10 w-[calc(100%+5rem)]`로 부모의 좌우 패딩만큼 폭을 넓혀 가장자리까지 흰
  배경이 닿게 했습니다(`plan-detail-header.tsx`/`plan-detail-edit-header.tsx`)
- **AI 제안서 생성은 폼 없이 바로 호출(Phase 9)**: 지시서에 "버튼 내부 로딩 아이콘"만
  적혀 있고 제목·조직명·목적 등을 입력받는 UI는 없어서, `POST .../proposals`를
  빈 바디로 호출합니다 — 백엔드가 비어 있으면 `"{일정 제목} 제안서"`/`"Wordiga"`로
  기본값을 채웁니다(api-spec.md 13 Validation). 나중에 입력 폼이 필요해지면
  `ProposalCreateRequest`의 나머지 필드(`purpose`/`additionalRequest`)를 그대로
  쓰면 됩니다 — 타입에는 이미 있습니다
- **생성 성공 시 자동으로 "AI 제안서 보기" 탭으로 전환**: `PlanDetailHeader`의
  "AI 제안서 생성" 버튼은 `onCreateProposal` prop만 받고, 실제 mutation은
  `plan-detail-section.tsx`가 갖고 있습니다(`useCreateProposal(planId).mutate({}, {
onSuccess: () => setView("proposal") })`) — 생성이 끝나자마자 뷰어를 바로 보여주는
  게 Figma "AI 제안서 생성 완료" 흐름과 맞다고 판단했습니다
- **AI 제안서 생성 API는 동기(폴링 불필요)**: api-spec.md 13 `POST .../proposals`는
  요청 한 번에 완성된 `Proposal`(previewUrl/downloadUrl 포함)을 바로 돌려줍니다 —
  버튼의 로딩 스피너(`isCreatingProposal`)가 곧 전체 진행 상태이고, 별도의 진행률
  폴링·웹소켓은 필요 없습니다
- **DOCX 뷰어는 `docx-preview`가 그리는 실제 페이지(`<section>`)를 그대로 페이지네이션
  단위로 씀**: 이 라이브러리는 `renderAsync(blob, container, ..., {breakPages:true,
inWrapper:true, className:"wordiga-docx"})`를 호출하면 `.wordiga-docx-wrapper >
section.wordiga-docx`로 Word 문서의 실제 페이지 구분을 그대로 DOM에 렌더링합니다
  (패키지 소스 `renderWrapper`/`createSection` 확인). "이전/다음" 버튼은 그 section
  엘리먼트를 `scrollIntoView`로 스크롤 이동시키는 것뿐이라, 커스텀 페이지 계산 로직이
  없습니다. `docx-preview`는 렌더링 대상 컨테이너에 raw DOM을 직접 그려 넣어(React가
  모르게) 넣으므로, 그 컨테이너 div에는 React 자식을 두지 않고 로딩·에러 상태는
  형제 엘리먼트로 겹쳐 그립니다(`plan-detail-proposal-viewer.tsx`)
- **`previewUrl`/`downloadUrl`은 우리 백엔드가 아니라 presigned S3 URL이라 `shared/
api/instance.ts`(Authorization 헤더 자동 첨부)를 거치지 않고 평범한 `fetch()`로
  직접 받음** — `docs/todo/ai-plan-proposal-frontend.md`에 이미 정정돼 있던 내용
  그대로 구현
- **목 모드는 미리보기·다운로드를 아예 시도하지 않고 안내 문구로 대체**: `plan-mock.ts`의
  `createMockProposal`가 실제 DOCX를 만들지 않고 `previewUrl`/`downloadUrl`을
  `"about:blank"`로 두는 걸 그 파일 docstring이 명시하고 있어서, `env.useMockApi`가
  참이면 `fetch`를 시도하지도 않고 바로 "목 모드에서는 제안서 미리보기를 지원하지
  않습니다" 문구를 보여주고 다운로드 버튼도 비활성화합니다
- **다운로드 버튼은 `Button`의 `render` prop으로 `<a href={downloadUrl} download
target="_blank">`를 그림**: `shared/ui/pagination.tsx`의 `PaginationLink`가 이미
  쓰던 "`nativeButton={false}` + `render={<a .../>}`" 패턴을 그대로 따랐습니다.
  `disabled`가 걸리면 버튼 기본 스타일의 `disabled:pointer-events-none`이 앵커
  클릭도 그대로 막아줍니다(실제 클릭 차단을 `javascript_tool`로 확인)

## 3. 이번에 발견한 백엔드 갭 · 신규 확인 필요 사항

- **`PlanContent`에 썸네일 이미지 필드가 없음** → `docs/checklist/backend-pending.md` A-8.
  지금은 타입 아이콘 placeholder로 대체함
- 날씨 컴포넌트·실내여부·우천시 추천·예상 혼잡도는 이미 알려진 갭(B-13 등)이라 그대로 제외
- **"시간 입력"(카드별 수동 시간 지정) — 범위 제외로 확정 (2026-09-07)**: Figma 주석에는
  있으나 지시서 본문·`PUT .../contents` 요청 바디 어디에도 없어(api-spec.md 11) 구현하지
  않기로 확정했습니다 → `docs/checklist/planning-design-pending.md` B-18(해결됨)

## 4. Phase 순서 (남은 것)

원본 계획 파일: `C:\Users\nesi0\.claude\plans\sequential-floating-salamander.md`
(사용자 로컬 전용이라 팀과 공유 안 됨 — 아래 표가 공유 가능한 버전)

| #   | 내용                                                                                          | 상태                                                                                                               |
| --- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| 0   | `entities/plan` 슬라이스                                                                      | ✅ 완료                                                                                                            |
| 1   | 라우트 스켈레톤 + 장바구니 연결(B-15)                                                         | ✅ 완료                                                                                                            |
| 2   | 메인 레이아웃(헤더·일자별 카드·지도·지도/AI제안서 탭 껍데기)                                  | ✅ 완료                                                                                                            |
| 2b  | 스크롤 시 헤더 고정(일반 node-id 1649-15588, 편집모드 node-id 1935-20006)                     | ✅ 완료                                                                                                            |
| 3   | 일정 카드 4 states: default/long title/입장료 무료/error                                      | ✅ 완료 (node-id 1649-15671/-15711/1761-15468/-15499)                                                              |
| 4   | 타이틀 옆 미트볼 버튼 패널                                                                    | ✅ 완료 (node-id 1761-16179, "이름 수정하기"만 동작)                                                               |
| 5   | 지도 인터랙션(첫 화면/스크롤 1·2일차 포커싱/복귀 버튼/당일치기 축소)                          | ✅ 완료 (node-id 2008-17197/-17658/-18114/-18575, 줌인은 미포함 — 위 "확정한 것" 참고)                             |
| 6   | 일정 편집 모드(체크박스, 삭제·편집완료 버튼, `PUT contents` 연동)                             | ✅ 완료 (node-id 1935-19659)                                                                                       |
| 7   | 드래그 순서 변경(`@dnd-kit`, 104% scale, 타 일자 이동, 8개/일 제한)                           | ✅ 완료 (node-id 1935-20601/-20921/-21241)                                                                         |
| 8   | 장소 추가 모달(Overview/헤더고정/숙소변경/Empty/관광지 클릭→기존 상세모달 재사용 + 8·25개 캡) | ✅ 완료 (node-id 1935-22161/-23421/2008-24092/1935-23406/-22943)                                                   |
| 9   | AI 제안서 생성 버튼+완료 뷰어(`docx-preview`)+다운로드                                        | ✅ 완료 (node-id 2071-13393/1652-16891/1761-17146 — QA 2차에서 Figma 실측 완료, 아래 "6. QA 피드백 반영" 2차 참고) |

## 5. 조심할 것

- **카카오맵 마커는 `setBounds` 직후 바로 다 안 붙고 몇 초 걸릴 수 있습니다 —
  버그 아닙니다.** Phase 6에서 편집 중 삭제로 마커 배열이 바뀔 때도 재현됩니다(스크린샷
  찍었을 때 2/3개만 보였다가 몇 초 뒤 3개 다 나타남). 급하게 재진단하지 말고 몇 초 더
  기다려서 확인하세요. 근본 원인은 `plan-detail-map.tsx` docstring의 Figma 이탈 설명 참고
- **Browser 도구의 콘솔 로그를 디버깅에 그대로 믿지 마세요.** Phase 5 지도 마커 버그를
  추적하는 동안 `read_console_messages`가 이미 지운 `console.log`를 여러 파일 수정·서버
  재시작 이후에도 계속 돌려주는 걸 확인했습니다(세션 전체에 걸쳐 최대 500개를 누적하는
  듯). 실시간 상태 확인은 `document.querySelectorAll`로 실제 DOM을 직접 읽거나, 임시로
  `data-*` 속성에 값을 노출해 확인하세요 — 콘솔 로그는 오래된 결과와 섞여 나올 수 있습니다
- **(Phase 2b 완료됨) 헤더 sticky 검증 시 스크린샷을 곧이곧대로 믿지 마세요.** 스크롤 직후
  찍은 스크린샷이 실제로는 고정된 헤더를 마치 고정 안 된 것처럼 보여주는 경우를
  확인했습니다(`javascript_tool`로 `getBoundingClientRect()`/`window.scrollY`를 직접
  읽으면 정확함) → `browser-console-log-staleness` 메모리에 추가 기록
- **(Phase 7 완료됨) 드래그 순서 변경 실사용 검증 시 참고**: `left_click_drag`로는 안
  되니 위 "확정한 것"의 합성 `PointerEvent` 방법을 쓰세요. 합성 이벤트로 테스트하면
  dnd-kit의 `DragOverlay` 포털 엘리먼트(`position: fixed`, `<body>` 하위)가 드롭 애니메이션
  없이 남아있는 경우가 있었는데, 실제 마우스 드래그에서는 재현 안 되는 테스트 방법 특유의
  잔상이라 코드 수정은 하지 않았습니다
- **(Phase 8 완료됨) 8개/일·25개/총 상한은 백엔드 `PUT .../contents` 실제 검증(1~10개,
  api-spec.md 11)과 다릅니다** — 기존 장바구니 25개 상한(T-7)과 같은 선례로 그대로
  구현했고, 같은 상수(`MAX_CART_CONTENT_COUNT`)를 재사용해 `checklist/
team-review-pending.md` T-9로 기록했습니다(T-7 결정에 연동)
- **(Phase 8 완료됨) 상세 모달 재사용은 코드 이동(entities 레이어)으로 해결했습니다** —
  위 "확정한 것"의 FSD 리팩터링 항목 참고. 다음에 이 상세 모달을 세 번째 화면에서도
  재사용해야 하면 그 화면 전용 얇은 래퍼만 추가하면 됩니다(패널 자체는 손댈 필요 없음)
- **(QA 2차에서 확인 완료) node-id=2071-13393/1652-16891/1761-17146** — 사용자가 정확한
  node-id URL을 다시 줘서 Browser로 직접 열어 실측했습니다(1차 때는 Figma MCP 호출 한도 +
  대상 프레임을 못 찾아 지시서 텍스트만으로 구현했던 부분). 결과는 아래 "6. QA 피드백 반영"
  2차 참고 — 로딩 버튼은 "+" 아이콘 그대로 두고 문구만 "생성 중"으로 바뀌는 것(진행률 %
  없음, 우리가 추가한 스피너는 지시서 "가능하면 추가"를 반영한 자체 개선), 다운로드는
  PDF/DOCX 두 형식을 고르는 드롭다운이었습니다
- **(Phase 9, QA 라운드에서 대체) 목 모드는 실제 DOCX 대신 `jsPDF`로 만든 테스트용
  PDF를 보여줍니다** — 처음엔 "목 모드에서는 지원하지 않습니다" 안내만 띄웠는데,
  사용자가 "PDF로라도 테스트 가능하게 해달라"고 요청해 바꿨습니다. 아래 "6. QA 피드백
  반영"의 마지막 항목 참고. 실 백엔드가 붙은 뒤에는 진짜 DOCX로 `docx-preview` 경로
  (페이지네이션 버튼 포함)를 한 번 더 확인하세요 — PDF 경로와 DOCX 경로는 완전히
  분리된 코드라(`env.useMockApi` 분기) 서로 영향을 주지 않습니다

## 6. QA 피드백 반영 (2026-09-07, 1차)

사용자가 전체 phase 완료 후 Figma와 직접 대조하며 준 피드백 9개를 반영했습니다. 아래
순서는 피드백 원문 순서와 같습니다.

1. **좌측 헤더 및 컴포넌트들의 위치** → 번호 배지(①②③)가 카드 테두리 **안**에 있던 걸
   **밖**으로 뺐습니다. Figma를 실측해보니 배지가 카드와 다른 상자라 왼쪽에 간격을 두고
   떨어져 있고, 그게 카드 사이 이동시간 표시와 함께 세로로 쭉 이어지는 "타임라인"
   느낌을 줍니다. `plan-detail-card.tsx`에서 배지 렌더링을 떼어내 `plan-detail-day-
list.tsx`가 배지+카드를 나란히 그리도록 바꿨습니다(`PlanDetailCard`는 이제
   `index` 대신 `className`만 받음).
2. **콘텐츠 사이 화살표(이동시간) 디자인** → 작은 세로 틱 선 + 시계 아이콘이던 걸,
   Figma 실측대로 테두리 있는 알약(pill) 모양 + 자동차 아이콘(`lucide-react`의
   `Car`)으로 다시 그렸습니다(`plan-detail-time-card.tsx`). 배지와 같은 왼쪽 위치에서
   시작하도록 들여쓰기를 없앴습니다.
3. **우측 토글(지도 보기/AI 제안서 보기) 디자인** → 밑줄 탭이던 걸, Figma 실측대로
   "선택된 탭만 옅은 회색 알약 배경 + 왼쪽 정렬(균등폭 아님)"로 다시 그렸습니다
   (`plan-detail-view-tabs.tsx`).
4. **지도 점선 경로가 마커 중심과 어긋나는 현상** → 원인은 `use-kakao-map-markers.tsx`의
   `CustomOverlay` 앵커가 `yAnchor: 1`(마커 콘텐츠의 **바닥**을 좌표에 맞춤)로 돼
   있었던 것이었습니다. 마커가 전부 원형 배지(핀 모양이 아님)라 좌표는 배지의
   **중심**과 맞아야 하는데, 바닥 기준이라 배지 중심이 좌표보다 반지름만큼 위로 떠
   보였고, 그 좌표를 그대로 잇는 점선(`plan-detail-map.tsx`)은 어긋나 보였습니다.
   `yAnchor: 0.5`로 수정 — `/plan` 지도(`plan-design-map-marker.tsx`, 얘도 원형
   배지)에도 같은 훅을 쓰므로 그쪽 마커 정렬도 같이 고쳐졌습니다.
5. **편집-장소추가 모달 위치** → Figma(node-id=1935-22161)를 실측해보니 이 모달은
   편집 모드 헤더(삭제/장소추가 버튼 줄)를 가리지 않고 **그 아래**에서 시작합니다.
   기존엔 `inset-y-4`(위쪽 여백 16px)라 sticky 헤더와 거의 같은 위치에서 시작해
   겹쳐 보였습니다(스크린샷으로 확인한 "겹침"은 사실 진입 애니메이션 도중 캡처된
   프레임이라 실제 겹침은 아니었지만, 최종 정지 위치 자체가 Figma와 달랐습니다).
   `PLAN_DETAIL_OVERLAY_POSITION_CLASSNAME = "top-[7.5rem] bottom-4 left-4"`
   상수를 `plan-detail-add-content-modal.tsx`에 두고, 관광지 클릭 시 뜨는 상세
   모달(`plan-detail-content-detail-modal.tsx`, 공용 `TourismContentDetailPanel`
   재사용)도 새로 추가한 `positionClassName` prop으로 같은 값을 받아 씁니다 — `/plan`
   장바구니 쪽(`plan-design-detail-modal.tsx`)은 이 prop을 안 줘서 원래 위치
   (`inset-y-4 left-4`) 그대로입니다.
6. **모달 내부 카드 제목 "..." 처리** → `line-clamp-1`을 썼었는데, 실제로는
   `display: flow-root`로 계산돼(이 환경의 Tailwind v4/Chrome 조합에서 재현 —
   원인을 더 파진 않음) 말줄임 없이 텍스트가 그냥 잘렸습니다. 여러 줄이 아니라 정확히
   "1줄 + 말줄임"이 필요한 자리라 `truncate`(`overflow:hidden`+`text-overflow:
ellipsis`+`white-space:nowrap`)로 바꿨더니 정상 동작합니다(`plan-detail-add-
content-row.tsx`). 카드 본문의 제목·카테고리(`plan-detail-card.tsx`, 최대 2줄
   허용)는 이 문제가 재현되지 않아 그대로 뒀습니다 — 혹시 나중에 거기서도 같은 증상이
   보이면 같은 원인일 가능성이 있습니다.
7. **장소 담기 시 모달에서 해당 콘텐츠 제거** → `plan-detail-section.tsx`가
   `edit.editDays`에서 뽑은 `existingContentIds`(Set)를 `PlanDetailAddContentModal`에
   내려주고, 그 모달은 서버가 준 목록에서 이미 담긴 콘텐츠를 걸러냅니다. 인라인 "담기"
   버튼과 상세 모달의 "일정에 장소 담기" CTA 둘 다 결국 `edit.addContent`로 귀결되고
   `editDays`가 갱신되므로, 어느 경로로 담든 목록에서 바로 사라집니다.
8. **일정 편집 드래그 중 원본 카드 투명 처리** → `PlanDetailEditSortableCard`가
   `isDragging`을 카드의 `scale-105` 시각 효과 prop으로 넘기던 걸 없애고, 대신 `style`에
   `opacity: isDragging ? 0 : 1`을 직접 넣었습니다. 이제 손에 들려 움직이는 카드는
   `DragOverlay`가 그린 104% 확대 사본 **하나만** 보이고, 원래 자리는 완전히
   투명해져(레이아웃 공간은 유지) 두 장이 겹쳐 보이던 문제가 없어집니다. ⚠️ 이번엔
   Phase 7 때 썼던 합성 `PointerEvent` 테스트 방법이 이 세션에서는 dnd-kit 드래그를
   못 일으켜(원인 불명 — 이전엔 됐던 스텝 수·타이밍 그대로 재현 안 됨) 코드 리뷰로만
   검증했습니다. 실제 마우스로 한 번 드래그해서 원본이 안 보이는지 확인해 주세요.
9. **목 모드 제안서 미리보기 — PDF로 테스트 가능하게** → `jsPDF`(신규 의존성,
   `pnpm add jspdf`)로 그 자리에서 3페이지짜리 테스트용 PDF를 만들어 `<iframe>`으로
   보여줍니다(브라우저 내장 PDF 뷰어가 스크롤·페이지 이동·확대를 자체 제공하므로
   `docx-preview`용 이전/다음 버튼은 목 모드에서 숨깁니다). 다운로드 버튼도 같은 PDF
   blob URL을 가리키도록 바꿔 항상 눌러볼 수 있게 했습니다. 화면 위에 "목 모드 테스트용
   PDF입니다 — 실제 제안서 내용이 아닙니다" 문구를 노란 배너로 항상 띄워 실제 내용으로
   착각하지 않게 했습니다. ⚠️ `jsPDF` 기본 폰트(Helvetica)가 한글 글리프를 지원하지
   않아 한글 텍스트가 깨져 보입니다 — 테스트용 자리표시자라 폰트 임베딩까지는 하지
   않았습니다. 실제 흐름(생성→탭 전환→뷰어→다운로드) 검증에는 지장 없습니다.

**Figma 재확인 관련**: 이번 라운드는 처음으로 Overview(1649-11921)·장소 추가 모달
(1935-22161) 등 이미 "구현 완료"로 표시했던 노드를 다시 열어 실측하며 진행했습니다.
Phase 3~8 때 "확정한 것"으로 적어 둔 내용 중 이번에 뒤집힌 게 없는지 다음 QA 라운드
시작 전에 이 §6과 §2 "확정한 것"을 같이 훑어보는 걸 권합니다.

## 7. QA 피드백 반영 (2026-09-07, 2차)

1. **좌측 헤더 구조** → Figma(node-id=1761-13788 "기본"/1649-15484 "스크롤 시")를
   실측해보니 **기본(펼친) 상태의 헤더에는 "편집" 버튼이 없습니다** — 제목/메뉴 줄과
   전체폭 "+ AI 제안서 생성" 버튼만 있고, "편집"은 "1일차" 제목 옆에 별도로 붙어
   있습니다. 스크롤로 헤더가 접히면 그때는 헤더 제목 줄에 "AI 제안서 생성"(축약)과
   "편집"이 같이 나타납니다. `plan-detail-header.tsx`의 접힌/펼친 분기를 이 구조에
   맞게 다시 짰고, `plan-detail-day-list.tsx`에 `headingAction` prop을 추가해
   `plan-detail-section.tsx`가 **첫 번째 일자에만** "편집" 버튼을 넘깁니다.
2. **좌측 1~3일차 스크롤 시 경로 포커싱 미적용** → 진짜 버그였습니다.
   `use-active-day.ts`의 스크롤 정리(cleanup) 함수가 `cancelAnimationFrame(rafRef.
current)`만 부르고 `rafRef.current`를 `null`로 되돌리지 않아서, React StrictMode가
   개발 모드에서 마운트 직후 한 번 더 부르는 이 클린업 때문에 `scheduleRecompute`의
   "이미 예약됨" 가드가 취소된 요청 id를 계속 "대기 중"으로 착각해 그 뒤로 영원히 새
   프레임을 예약하지 않았습니다 — 그래서 첫 렌더 이후로는 스크롤해도 활성 일자가 전혀
   안 바뀌었습니다. `cancelAnimationFrame` 뒤에 `rafRef.current = null`을 추가해
   고쳤습니다. 실제 마우스 휠 스크롤(`computer` 도구)로 3일치 마커·점선 경로가 각
   구간에서 올바르게 진하게/연하게 바뀌는 것까지 확인했습니다. ⚠️ 검증 중
   `window.scrollTo()`(JS로 직접 스크롤)는 이 앱의 `scroll` 이벤트 리스너를 안
   트리거한다는 것도 확인했습니다 — 다음에 이 기능을 스크립트로 검증할 때는 반드시
   실제 휠 이벤트(`computer{action:"scroll"}`)를 쓰세요, `window.scrollTo`로 테스트하면
   활성 일자가 안 바뀌는 것처럼 보여 오탐이 납니다.
3. **편집-장소 추가 모달 위치** → 1차에서 임시로 정한 `top-[7.5rem] bottom-4 left-4`
   오프셋을 버리고, `/plan` 장바구니 상세 모달과 **완전히 같은 원리**로 바꿨습니다 —
   `plan-design-map.tsx`의 `detailModalSlot`처럼, 우측 지도/제안서 패널 자신의
   `relative` 박스 안에 모달을 형제로 겹쳐 그리므로 기본 위치(`inset-y-4 left-4`)
   그대로 써도 좌측 목록·좌측 sticky 헤더와 안 겹칩니다. `plan-detail-add-content-
modal.tsx`에서 이제 안 쓰는 `PLAN_DETAIL_OVERLAY_POSITION_CLASSNAME` 상수를
   지우고 `positionClassName` prop(기본값 없으면 `inset-y-4 left-4`)으로 바꿨습니다.
   당일치기(`isDayTrip`, 우측 패널 자체가 없음)만 예외로 이전 오프셋을 그대로 씁니다
   (`plan-detail-section.tsx`의 `isDayTrip` 분기).
4. **AI 제안서 생성 버튼 로딩 상태** (node-id=2071-13393) → Figma 실측 결과 버튼
   아이콘은 그대로 "+"이고 문구만 "AI 제안서 생성 중"으로 바뀔 뿐, 진행률 %도 별도
   로딩 아이콘도 없었습니다(디자이너 코멘트: "생성 아이콘 및 컬러 교체 예정"). 사용자가
   "가능하면 로딩 아이콘 추가"를 요청해서, Figma에 없는 `Loader2` 스피너(아이콘 교체)를
   자체적으로 추가하고 문구도 Figma대로 "생성 중"으로 바꿨습니다(`plan-detail-
header.tsx`, 접힌/펼친 버튼 둘 다).
5. **AI 제안서 뷰어 상단 안내 배너** (node-id=1652-16891) → Figma에 "해당 문서는 보기
   전용입니다. 내용 수정은 다운로드한 Docx 파일에서 진행해주세요."라는 파란 배너가
   항상 떠 있었습니다. 실제/목 모드 공통으로 이 배너를 추가하고, 목 모드 전용 안내
   ("목 모드 테스트용 PDF입니다...")는 그 아래 노란 줄로 별도 유지합니다
   (`plan-detail-proposal-viewer.tsx`).
6. **AI 제안서 다운로드 버튼** (node-id=1761-17146) → Figma에서 클릭하면 "PDF 형식으로
   저장하기"/"DOCX 형식으로 저장하기" 두 옵션의 드롭다운이 열렸습니다. 기존 단일
   다운로드 링크 버튼을 `shared/ui/dropdown-menu.tsx`(`plan-detail-title-menu.tsx`가
   쓰던 것과 같은 컴포넌트) 기반 드롭다운으로 바꿨습니다. 그런데 백엔드 `Proposal`
   응답은 DOCX `downloadUrl` 하나뿐이라 PDF 변환 결과물이 없습니다 —
   `plan-detail-title-menu.tsx`의 "이미지로 저장하기"/"파일로 저장하기"와 같은 이유로
   스펙에 없는 변환을 임의로 만들지 않고, 실제 모드에서는 "DOCX 형식으로 저장하기"만
   활성화하고 "PDF 형식으로 저장하기"는 비활성 placeholder로 남겼습니다
   (`docs/checklist/team-review-pending.md` T-10). 목 모드는 반대로 `jsPDF` 자리
   표시자가 PDF만 있어 "PDF 형식으로 저장하기"만 활성화됩니다.

**검증 방법 관련 팁**: 이번 라운드에서 Figma 큰 파일 안의 특정 node-id를 정확히 찾아
확대해서 읽는 게 여전히 까다로웠습니다 — `%` 줌 드롭다운에서 "200%로 확대"를 누르면
때때로 원하는 위치가 아니라 이전 뷰포트 중심을 기준으로 확대돼 엉뚱한 곳(빈 배경 등)이
확대되곤 했습니다. 그때마다 같은 node-id URL로 다시 `navigate`하면(재진입) Figma가
대상 프레임을 다시 뷰포트에 맞춰 자동으로 스크롤/줌해 주는 걸 활용했습니다 — 한 번에
안 되면 무리해서 pan/zoom을 반복하지 말고 재진입하는 게 더 빨랐습니다.

## 8. 백엔드 계약 대변경 (2026-09-12) — `startDate`/`endDate` 폐지, 이 화면 전면 영향

이 화면(그리고 목록 화면·일정 생성 화면)이 쓰는 `PlanDetailResponse`/`PlanSummary`의
핵심 필드가 백엔드에서 통째로 바뀌었습니다:

- `startDate`/`endDate` **완전 폐지** → `visitMonth`(`YYYYMM`) + `stayDays`로 교체,
  `days[].date`도 같이 사라짐(§2 "확정한 것"에 적어둔 날짜 기반 로직들이 전부 영향권)
- 제안서 `previewUrl`/`downloadUrl` → `docxUrl`/`pdfUrl`(nullable)로 개명, **일정
  하나당 제안서 1개**로 정책 변경 + 제안서 목록 API 삭제(대신 일정 상세 응답에
  `proposal` 필드 내장) — §7의 T-10 placeholder는 이제 실제로 채울 수 있게 됐지만
  `pdfUrl`이 `null`일 수 있다는 전제로 다시 짜야 함
- `PlanContent`에 `thumbnailUrl`이 추가됨(§3 A-8 해결) — 카드 아이콘 placeholder를
  실제 이미지로 교체 가능

**백엔드 개발자가 이 변경을 반영한 PR #12(`refactor/plan-fields`)를 올렸는데, 리뷰
결과 머지 보류로 결론 냈습니다** — `visitMonth` 포맷을 잘못 만들어 여전히 400이 날
가능성이 있고, 기간 표시 함수(`formatPeriodLabel`)에 하루 오차 버그가 있고, 무엇보다
`generate-plan-mock.ts`/`use-plan-edit.ts` 등 4개 파일을 안 고쳐서 **`tsc --noEmit`
자체가 실패**합니다. 상세 버그 목록과 고칠 순서는
[issue/2026-09-12-pr12-review.md](issue/2026-09-12-pr12-review.md), 백엔드 계약
변경 전체 정리는 [issue/2026-09-12-backend-api-sync.md](issue/2026-09-12-backend-api-sync.md)
참고. **이 화면을 다음에 다시 만지게 되면 두 문서부터 읽고, PR #12를 그대로
머지하지 말고 참고해서 새로 고칠 것.**

## 9. "장소 추가"/"숙소 변경" 모달에 필터·페이지네이션 추가 (2026-09-15)

**Figma 목업 없이 진행했습니다** — 기획이 이번엔 목업 없이 "시군구 필터, 페이지네이션,
카테고리(장소 추가만)"만 요청했고, 확인 질문 결과 "기존 패턴대로 자유 설계"로
확정했습니다. `/plan`(plan-design) 화면의 시군구 팝오버·테마 탭·카테고리 칩·5개 단위
블록 페이지네이션을 그대로 가져다 이 모달(`plan-detail-add-content-modal.tsx`, 폭
486px)에 맞게 새로 옮겼습니다. `widgets/plan-design`와 `widgets/plan-detail`는 형제
슬라이스라 직접 import할 수 없어(`eslint-plugin-boundaries`), 로직만 참고해 아래
파일들에 새로 작성했습니다:

- `plan-detail-add-content-filters.tsx` — 시군구 팝오버 + (add 모드만) 테마 탭 +
  카테고리 칩.
- `plan-detail-add-content-pagination.tsx` — `plan-design-content-list.tsx`와 같은
  `PAGE_BLOCK_SIZE=5` 계산을 복사한 축소판.

확인 질문에서 정한 결정들(전부 이 방식대로 구현·QA 확인 완료):

- **카테고리 필터 구조**: "장소 추가"는 `/plan`과 동일하게 테마 탭 + 카테고리 칩
  2단이지만, **숙소(LODGING) 탭은 뺐습니다**(관광지/체험·맛집/카페 2개만). 숙소는
  이미 "숙소 변경" 모달의 몫이기 때문입니다. "숙소 변경"은 테마 탭 없이 숙소 세부
  카테고리 칩만(호텔/콘도미니엄/펜션·민박/모텔/캠핑 등) 있습니다 — 이미
  `contentTypeId`로 숙소 하나로 고정돼 있어 테마를 고를 필요가 없습니다.
- **시군구 필터는 잠금이 아닙니다**: 모달을 열 때 초기값은 호출부가 넘긴
  `lDongSignguCd`(일정 지역, `plan-detail-section.tsx`의 `planRegionCode`)이고,
  사용자가 팝오버에서 다른 시군구(또는 "전체")로 자유롭게 바꿀 수 있습니다. 예전엔
  이 prop이 조용한 고정 필터였는데 이제는 "필터의 초기값"일 뿐입니다.
- 키워드·시군구·테마·카테고리 중 하나라도 바뀌면 `page`를 1로 리셋합니다(빈 페이지
  진입 방지, `plan-design-section.tsx`의 리셋 패턴과 동일). 테마를 바꾸면 카테고리
  선택도 같이 초기화합니다.

**mock 모드로 QA 완료**(`tourism-content-mock.ts`가 `theme`/`category`/
`lDongSignguCd`/`page`를 이미 전부 필터링해서 실동작 검증 가능): 시군구 변경 시
목록이 좁혀지는 것, 테마 탭 전환 시 카테고리 칩·목록이 같이 바뀌는 것(숙소 탭 없음
확인), 카테고리 칩 선택 필터링, 페이지 번호 이동, 숙소 변경 모달의 선택→교체까지
전부 브라우저로 클릭 테스트함. 필터 조합이 0건일 때 기존 안내 문구("검색어에 해당하는
장소가 없습니다")도 그대로 뜨는 것 확인.

**QA 중 발견한 별개 이슈(이 작업 범위 아님, 참고만)**: 로컬 mock plan 1000/1001이 이미
`proposal`이 채워진 상태로 저장돼 있어서 "편집" 버튼이 `disabled={!!plan.proposal}`
(제안서 생성 후엔 편집 잠금 — 의도된 동작)에 걸려 있었습니다. 테스트하려고
`localStorage`의 `wordiga-mock-plans`에서 planId=1000의 `proposal`을 잠깐 `null`로
바꿨다가 테스트 후 되돌려 놨습니다 — 이 화면을 다시 편집 모드로 열어야 하면 그
로컬스토리지 상태부터 확인할 것.

## 10. "장소 추가"/"숙소 변경" 모달 필터 UI를 정식 Figma로 교체 (2026-09-18)

§9에서 목업 없이 임시로 붙인 시군구/테마/카테고리 필터를 기획이 준 정식 Figma
(node-id=2490-13061 "장소 추가", -13425 "숙소 변경", -14243 "등록됨" 버튼)대로
다시 갈아엎었습니다. `get_design_context`(장소추가 모달, 등록됨 버튼)와 Browser
직접 열람(숙소변경 모달 — MCP 호출 한도 도달)으로 확인.

- 시군구 필터를 검색 입력과 같은 줄 왼쪽으로 옮김(`PlanDetailAddContentRegionSelect`,
  `plan-detail-add-content-filters.tsx`에서 분리).
- 테마 탭 + 카테고리 칩을 완전히 지우고 인기(POPULAR)/추천(PERSONALIZED)/시즌
  (SEASONAL) 정렬 탭으로 교체(`PlanDetailAddContentTypeTabs`, 장소추가·숙소변경
  공통) — 스타일은 `plan-design-header.tsx`와 같은 `CHIP_BASE` 계열 재사용.
  ⚠️ Figma 자체에 세 번째 탭의 한글 카피가 없어(다른 둘만 번역됨) "SEASONAL"
  영문 그대로 구현함 — 한글 카피가 정해지면 `LIST_TYPE_TABS`의 label만 바꾸면 됨.
- 카드에 "워크샵 적합도 N%" 그라데이션 문구 추가(`from-brand-lv2 to-brand-lv3`,
  `tokens.css`에 이미 있던 토큰 재사용) — 장소추가·숙소변경 공통.
- 장소추가: "담기"→"추가" + 아이콘을 lucide `Plus`에서 프로젝트 svg
  (`shared/assets/icons/plus.svg?react`)로 교체. 이미 담긴 콘텐츠는 목록에서
  지우지 않고 버튼을 `disabled` + "등록됨"으로 바꿈(Figma node-id=2490-14243) —
  `shared/ui/button.tsx`의 `secondary` variant가 이미 `disabled:text-zinc-300` +
  전역 `[&_svg:not(.color-keep)_*]:fill-current` 규칙을 갖고 있어서 아이콘까지
  자동으로 흐려짐(별도 스타일 불필요, 아이콘 자체의 `fill="#27272A"` 하드코딩보다
  이 클래스가 우선 적용됨). 페이지 크기도 10으로 변경.
- 숙소변경: "선택"→"변경" + lucide `RefreshCw`(지시서가 "추후 svg 추가 예정"이라고
  명시해 임시 대체 아이콘 사용 — 실제 svg가 오면 import만 바꾸면 됨). 지시서에
  없는 항목이라 이미 담긴 숙소를 목록에서 지우는 기존 동작과 페이지 크기 10으로 변경
- mock 모드로 실제 편집 모드 진입해 두 모달 모두 브라우저로 확인: 시군구 변경 시
  목록이 좁혀지는 것, 인기/추천/SEASONAL 탭 전환 시 목록이 바뀌는 것(SEASONAL은
  실제로 다른 정렬 결과가 나옴 — mock이 `type`별 정렬을 다르게 흉내냄),
  "워크샵 적합도" 그라데이션(computed style로 `linear-gradient(...brand-lv2...
brand-lv3)` 확인), 장소추가의 "등록됨" disabled 처리, 숙소변경에서 현재 숙소가
  여전히 목록에서 빠지는 것까지 전부 확인 완료.

## 11. 9/20~21 작업분 — 메인·`/plan`·이 화면 전반 UI 정리 + 백엔드 PR #51·#53 추종 (2026-09-21)

PC에서 이틀간 진행한 37커밋(`39b3b8b`~`d649da4`)을 화면별로 묶었습니다. 전부
`develop`에 머지됐고 `tsc --noEmit` 통과, `pnpm lint`는 0 errors / 12 warnings
(미사용 import 위주 → `docs/todo/minor-cleanups.md` 6번).

### 이 화면(`/plans/[planId]`)

- **편집 상한을 "8개/일"만 남기고 총 25개 상한 제거**(`3ae6818`) — 백엔드 PR #51
  (`53051ce`)이 `PUT /plans/{planId}/contents` 검증을 일자별 `contentIds` 최대 8개로
  바꾸고 전체 총합 상한을 없앴기 때문(자연 상한 = `stayDays × 8`). §5의 "8개/일·25개/총
  상한은 백엔드와 다름" 메모는 이제 절반만 유효 — 25는 사라졌고 8개/일은 백엔드와 일치.
  `MAX_CART_CONTENT_COUNT`는 장바구니(`/plan`)에서만 쓰입니다
- **숙소 변경 대상 버그 수정**(`3ae6818`) — "변경" 버튼을 누른 카드가 아니라 항상
  `findAccommodation(editDays)`의 첫 번째 숙소가 바뀌던 문제. 클릭 시점의 `contentId`를
  `changeTargetAccommodationId` state로 고정해 모달에 넘기도록 변경
  (`plan-detail-section.tsx`)
- **일차를 전부 비운 채 "편집 완료"를 누르면 클라이언트에서 먼저 막음**(`73f32d4`) —
  백엔드 `PlanContentsUpdateRequest.Day.contentIds`가 `@NotEmpty`라 400("요청값을 확인해
  주세요.", 어느 일차인지 안 알려줌)이 나던 것을 `use-plan-edit.ts`의 `validationError`
  ("각 일차에는 최소 1개 이상의 장소가 포함되어야 합니다.")로 대체. footer의
  `isError/error` prop을 `errorMessage: string | null` 하나로 합쳤고, mock
  (`putMockPlanContents`)도 같은 400을 재현하도록 맞춤
- **"장소 추가"를 전용 API로 분리**(`c779f47`, 백엔드 PR #53 `3d8d8db`) —
  `GET /api/v1/tourism/contents/places`(서버가 축제·숙소를 항상 제외, `type`은
  POPULAR/SEASONAL/PERSONALIZED만 허용). `getTourismPlaces`/`useTourismPlaces`/
  `TourismPlacesParams` 신설, mock은 `getMockTourismPlaces`. "숙소 변경"은 기존
  `GET /tourism/contents?contentTypeId=32&capacitySatisfied=true`를 유지하되 캠핑
  (`AC05`, `CAMPING_CATEGORY_CODE`)을 클라이언트에서 한 번 더 거릅니다 — 이 클라이언트
  필터는 백엔드 PR #54가 캠핑을 서버에서 전면 제외하면서 **불필요해졌을 가능성이 큼**
  (§12). 페이지 채움 부족 현상은 `docs/checklist/backend-pending.md` A-16
- **아이콘·뱃지 UI**: 편집 아이콘(`368449c`)·숙소변경 "변경" 아이콘을 임시 lucide
  `RefreshCw`에서 프로젝트 `change.svg`로 교체(`febde87` — §10의 "실 svg 오면 교체"
  완료), rail 뱃지·지도 마커 숫자 정중앙 정렬(`1ce9975`), 뱃지 UI 변경(`ff0f010`),
  lucide 아이콘 배경 유무 정리(`4b7af0f`/`a3f7300`), 안내 아이콘 hover 색(`2bfa614`),
  아이콘 미적용 컴포넌트 일괄 정리(`ca70407`)
- **이동정보 보존 이슈(A-15) 해결 반영**: 백엔드 PR #51이 이전 콘텐츠가 바뀐 구간의
  `travelTimeMinutes`/`travelDistanceMeters`를 `null`로 초기화하도록 고쳐 mock과 실
  API 동작이 같아짐 — `plan-mock.ts`의 "실 백엔드와 의도적으로 다름" 주석을 정정

### `/plan`(일정설계)·상세 모달

- 숙소(STAY) 탭에 `contentTypeId=32` + `capacitySatisfied=true` + `participantCount`
  (검색바 인원) 동시 전송(`dec618b`) — `theme=LODGING`만으로는 캠핑 등 실제로 묵을 수
  없는 곳이 섞여서
- 상세 모달에 **근처 축제 목록** 추가(`ca3f4de`) — `GET /api/v1/tourism/contents/festivals`
  (`visitMonth` 필수, 없으면 400이라 호출 전 반드시 확인), `festival-display.ts` +
  `tourism-content-nearby-festival-list.tsx`. `/plan` 모달과 이 화면의 장소추가 모달
  양쪽에서 `visitMonth`를 주입
- 카테고리 칩 좌우 스크롤 버튼(`6174a65`), "축제공연행사" 카테고리 숨김(`974a5d2` —
  백엔드 PR #51/#53이 일반 목록에서 축제 타입 조회를 차단), 적합도 텍스트를
  `brand-lv2→lv3` 그라데이션으로(`8758ed7`, B-11 해결), 지도 마커 아이콘 선택 로직
  인라인(`f3cf0df`)
- 상세 모달/상세정보 아이콘 svg 6종 추가·적용(`3e3d116`: `ai_1`/`change`/`size_room`/
  `thumb-up1`/`umbrella_1`/`user_2` — §10 객실 면적 임시 `room.svg`도 `size_room.svg`로
  교체됨), 휴무일 출력 형식 변경(`a7e3d40`)

### 메인 화면·헤더

- 메인 푸터 신설(`widgets/main-footer`, `80b6312`)
- "최근 담고 있던 일정" 배너를 Figma node-id=2073-13961대로 재작업(`26ddc87`: 좌측
  라벨 + 우측 `secondary` 버튼 구조) — 문구 소스 분리는 위 "미적용 잔여물" stash 참고
- 로그인 회원 전용 **PERSONALIZED 캐러셀** 추가(`a8ad97a`), 검색바에 입력된
  `visitMonth`·`ageGroups`를 함께 전송(`b20eb5b`). 캐러셀 문구 수정, 메인에서만 주소
  전체가 보이던 현상 수정(`39b3b8b`)
- 헤더: 위시리스트 링크를 상시 노출 대신 **"내 일정" hover 드롭다운**으로 이동, "내 일정"
  옆에 `planList.totalCount` 표시(`2dbb3c9` — A-13 해결 반영)

### 문서

- `backend-pending.md` A-4(개인화 `isWished`)·A-15(이동정보 보존) 해결 처리, A-16 신설
- `problem/personalized-iswished-backend-bug.md` 해결 표시 + mock의 버그 재현 분기 제거

## 12. 백엔드 PR #54 반영 — 2026-09-21 전부 완료 (PR 머지 2026-09-21 17:18, 커밋 `0663ad0`)

> 아래 첫 문단과 표는 반영 전(작성 당시) 기록입니다. 표 아래 "반영 완료" 문단들이 현재 상태입니다.

프론트 마지막 커밋(17:43)보다 25분 앞서 머지됐지만 프론트에는 전혀 반영되지 않았습니다
(`grep satisfactionScore|rain-alternatives` 결과 0건). **코드 작업은 사용자 지시가 있을
때 시작** — 여기엔 무엇이 바뀌었고 어디를 고치면 되는지만 적어둡니다.

| 백엔드 변경                                                                                                                                                                                       | 프론트에서 할 일                                                                                                                                                                                                               | 관련 코드                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `GET /plans/{planId}/rain-alternatives` 신설 — 실외·판정불가 콘텐츠별 근처 실내 대체 후보 최대 3개(`sourceContentId`, `isOutdoor`, `alternatives[]{contentId,title,thumbnailUrl,distanceMeters}`) | §3·A-9에서 "백엔드 미제공"이라 제외했던 카드의 "우천시 추천 ⓘ {대체 콘텐츠명}" 서브 콘텐츠 줄(Figma node-id=1649-15711)을 **이제 구현 가능**. 기획 지시(어느 후보를 보여줄지, 클릭 동작) 확인 후 착수                          | `entities/plan/api/*`, `plan-detail-card.tsx`                                                       |
| `GET /tourism/contents`에 `stayDays`(1~3) 파라미터 추가 — 상세와 동일한 만족도 계산 입력                                                                                                          | `/plan` 목록·숙소변경 모달 조회에 검색바의 체류 일수(`stayType` → `stayNights+1`, `search-condition-mapper.ts`와 같은 규칙)를 실어 보내기                                                                                      | `plan-design-section.tsx`, `plan-detail-add-content-modal.tsx`, `TourismContentListParams`          |
| 목록 `items[].satisfactionScore`(nullable) 추가 — 상세 `satisfaction.totalScore`와 같은 값                                                                                                        | 적합도 표시 소스 통일 검토: 지금 `/plan` 카드는 `satisfaction.totalScore`, 장소추가 row(`plan-detail-add-content-row.tsx:71`)는 `recommendationScore`를 "워크샵 적합도 %"로 씀 — 둘을 `satisfactionScore`로 맞출지 기획과 결정 | `TourismContentSummary` 타입, 위 두 컴포넌트                                                        |
| 캠핑(`AC05`)을 목록·상세·위시·일정 선택 전 경로에서 서버가 제외, 카테고리 응답에서도 제거                                                                                                         | 숙소변경 모달의 클라이언트 캠핑 필터(`CAMPING_CATEGORY_CODE`)와 mock 카테고리의 `AC05`를 걷어낼 수 있는지 실 API로 확인 후 정리. A-16(페이지 채움 부족)의 캠핑 기인분은 자연 해소                                              | `plan-detail-helpers.ts`, `plan-detail-add-content-modal.tsx`, `shared/api/mock/tourism-catalog.ts` |

같은 PR에서 `AiPlanRequest`(AI 서버로 가는 요청)에도 실내외·후보 변경이 있었지만
프론트 계약과는 무관합니다.

**2026-09-21 `stayDays`·`satisfactionScore` 반영 완료** — 위 표 2·3행 전부 끝냈습니다.
`stayDays`는 `search-condition-mapper.ts`에 `toStayDays()`를 export해 규칙을 한 곳에
모으고, `/plan` 숙소 탭·숙소 변경 모달(호출부가 `plan.stayDays`를 그대로 넘김) 양쪽에
실어 보내도록 고쳤습니다. 3행의 "적합도 표시 소스 통일"은 사용자 확인 결과
`recommendationScore`가 백엔드 내부 정렬용일 뿐 화면 표시용이 아니라고 해, 장소추가
row도 `/plan` 카드와 같은 `satisfaction.totalScore`로 통일했습니다 — 자세한 내용은
`checklist/backend-pending.md` C-2·C-3.

**2026-09-21 캠핑(`AC05`) 필터 정리 완료(C-4)** — 위 표 4행도 끝냈습니다. 사용자가 실
API로 `GET /tourism/contents?contentTypeId=32`를 직접 확인한 결과 캠핑은 애초에
숙박(`32`)이 아니라 레포츠(`28`)로 분류돼 있어 섞여 나오지 않았습니다(PR #54의 서버
전면 제외와 무관하게 원래도 안 오던 것). `plan-detail-helpers.ts`의
`CAMPING_CATEGORY_CODE`와 숙소변경 모달의 클라이언트 필터를 제거하고, mock 카테고리
(`MOCK_THEME_CATEGORY_GROUPS`)에서도 `AC05`를 빼 실 API와 같은 결과가 나오도록
맞췄습니다 — 자세한 내용은 `checklist/backend-pending.md` C-4.

**2026-09-21 우천 대체 장소(C-1) 반영 완료** — 위 표 1행도 끝냈습니다. `entities/plan`에
`getRainAlternatives`/`useRainAlternatives`(+ mock), `plan-detail-card.tsx`에 "우천시
추천" 서브 콘텐츠 줄을 추가했습니다. 기획 확인 결과 후보는 최상위 1개만·클릭 불가·
후보 0개면 줄 숨김으로 확정했습니다 — 근거와 임의로 정한 툴팁 문구·mock 단순화는
`checklist/backend-pending.md` C-1 참고. mock 모드(`/plans/1000`)로 실외 콘텐츠 카드에
줄이 뜨는 것·편집 모드 진입 시 사라지는 것(`PlanDetailEditCard`가 별도 컴포넌트라
자연히 안 뜸) 확인 완료. 실 API 연동 시 재확인할 것: 문화시설이 아닌 실제 백엔드
카테고리(VE06/VE07/EX02) 기준 후보가 mock과 다르게 보일 수 있음.

### 실 API 재검증이 필요한 것 (지금까지 mock으로만 확인)

- PERSONALIZED 구획의 하트 표시(A-4 해결 후 실기기 미확인)
- 지도 날씨 배지 — 과거 A-11에서 관측소 매핑 불일치로 503 우려가 있었고 코드상 고쳐진
  것까지만 확인
- 진짜 DOCX의 `docx-preview` 경로(§5 마지막 항목 — mock은 jsPDF PDF로 대체 중)
- 편집 저장 400 흐름(일차 비움 외의 서버 검증 실패 메시지)
