# 일정설계 페이지 — 검색하기 버튼의 목적지

- **확인**: 2026-08-05 · **최종 확인**: 2026-08-20 (`handleSearch`가 여전히 비어 있음)
- **선행 결정**: 검색 조건 → API 파라미터 매핑 → [checklist/planning-design-pending.md](../checklist/planning-design-pending.md) B-1

---

## 현재 상태

[page.tsx](<../../src/app/(routes)/(main)/page.tsx>)의 `handleSearch`가 비어 있습니다.
사용자가 날짜·인원을 고르고 "검색하기"를 눌러도 아무 일도 일어나지 않습니다.

입력값은 `workshop-search-store`(Zustand)에 유지되고 있습니다.

## 검색 조건을 어떻게 넘길 것인가

`workshop-search-store`는 모듈 최상위에서 `create()`를 호출하는 **모듈 싱글턴**입니다
(Context Provider로 감싸지 않았고, 인스턴스별로 만들지도 않습니다).

App Router의 클라이언트 사이드 내비게이션(`router.push`, `<Link>`)은 JS 번들을 다시 로드하지 않으므로
**모듈이 살아있고 스토어 값도 유지됩니다. 라우트를 건너 전달됩니다.**

> 2026-08-20 정정: 이전 문서에는 "Zustand로는 라우트 간 전달이 안 된다"고 적혀 있었으나 **사실이 아닙니다.**
> 코드를 확인하지 않고 쓰인 문장이었습니다.

### 그래서 지금 구조로 그냥 됩니다 — 한 줄만 열면

[index.ts](../../src/widgets/workshop-search-bar/index.ts)가 UI 컴포넌트 3개만 export하고 스토어는 내보내지 않습니다.
일정설계 페이지에서 읽으려면 슬라이스 공개 API에 스토어를 추가하세요. `app` → `widgets` 방향이라 FSD 규칙 위반이 아닙니다.

### 진짜 정해야 할 것 — 콜드 로드

스토어는 **모듈이 새로 평가되는 순간 초기값(전부 `null`)** 으로 돌아갑니다.

| 진입 경로                      | 검색 조건    |
| ------------------------------ | ------------ |
| 메인화면에서 "검색하기" 클릭   | ✅ 유지됨    |
| 새로고침(F5)                   | ❌ 비어 있음 |
| URL 직접 입력 · 북마크 · 새 탭 | ❌ 비어 있음 |
| 링크 공유받아 접속             | ❌ 비어 있음 |

**일정설계 페이지 URL이 단독으로 열렸을 때 무엇을 보여줄지**가 결정 사항입니다.

- 조건이 없으면 `/`로 돌려보내고 검색바를 채우게 한다 → 스토어만으로 충분합니다
- 새로고침·공유가 동작해야 한다 → 그때 URL 쿼리 파라미터가 필요합니다.
  이 경우에도 스토어를 버릴 필요는 없습니다. **입력 중 상태는 스토어, 확정된 조건은 URL**로 나누는 조합이 자연스럽습니다

계획서 공유가 서비스 성격상 흔한 시나리오라면 후자를 권하지만,
**"URL을 안 쓰려고 Zustand를 넣었다"는 원래 의도가 틀린 게 아닙니다** — 정상 이동 경로에서는 그대로 동작합니다.

## 남은 것

- 일정설계 페이지 기획·디자인
- 검색 조건 → `POST /api/v1/plans/generate` 파라미터 변환 (매핑 규칙 확정 후)
- 생성된 일정 화면 → [ai-plan-proposal-frontend.md](ai-plan-proposal-frontend.md)
- 콘텐츠 필터링 기능 (결정: 2026-09-05) — 별도 검색 결과 페이지 대신 이 페이지 안에 흡수. `GET /api/v1/tourism/contents`의 `keyword`/`contentTypeId`/`lDongSignguCd` 필터·`page`/`hasNext` 페이지네이션을 그대로 씁니다 → [search-result-list.md](search-result-list.md)
