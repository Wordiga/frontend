# 위시 동기화 미커밋 작업 — 해소됨

- **발견**: 2026-08-20 · **해소 확인**: 2026-09-05 (`git status` / `develop` 대조)
- 원 문서: `docs/problem/uncommitted-working-tree.md` (이 파일로 대체)

---

## 무엇이었나

2026-08-20 시점에 위시 동기화 재설계(캐시 낙관적 업데이트)와 `TourismListType` 확장이
**워킹트리에만 있고 커밋되지 않은 상태**였습니다. 브랜치를 갈아타면 사라질 위험이 있어
`problem/`으로 기록해 두었습니다.

## 지금 상태 — 전부 해소

- **워킹트리 clean** — 미커밋 변경이 없습니다
- 위시 동기화 수정 3파일은 `develop`에 반영됐습니다
  (`fix/tourism-content-wished-flag` 계열 브랜치 → `develop` 머지)
- `TourismListType` 확장은 **`RELATED`만** 들어갔습니다.
  `PERSONALIZED`는 쓰는 화면이 없어 의도적으로 제외한 상태 그대로입니다
  ([types.ts](../../src/entities/tourism-content/model/types.ts)의 주석 참고) —
  당시 문서가 권했던 "쓰는 화면이 생길 때 그 작업의 일부로 넣는다"가 그대로 지켜졌습니다

개인화 추천 화면(로드맵 6번)을 시작할 때 `PERSONALIZED`를 추가하면 되고, 그 전에
백엔드 `isWished` 버그 확인이 필요합니다 → [problem/personalized-iswished-backend-bug.md](../problem/personalized-iswished-backend-bug.md)
