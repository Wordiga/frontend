# 검색 결과 목록 화면

- **확인**: 2026-08-05 · **최종 확인**: 2026-08-20
- **백엔드**: 이미 구현됨 — `GET /api/v1/tourism/contents`의 `keyword`/`contentTypeId`/`lDongSignguCd` 필터 + `hasNext` 페이지네이션

---

## 현재 상태

메인화면은 `POPULAR`/`SEASONAL` 캐러셀 2개만 쓰고, 응답의 `page`/`hasNext`를 사용하지 않습니다.
검색 결과를 목록으로 보여주는 화면이 없습니다.

## 이 화면을 만들 때 함께 넓혀야 할 타입

프론트 `TourismContentListParams`/`TourismListType`이 백엔드보다 좁습니다.

| 구분       | 백엔드 실제                                                                | 프론트                |
| ---------- | -------------------------------------------------------------------------- | --------------------- |
| 파라미터   | `referenceContentId`, `capacitySatisfied`, `participantCount`, `ageGroups` | 없음                  |
| `ListType` | `POPULAR`, `SEASONAL`, `PERSONALIZED`, `RELATED`                           | `POPULAR`, `SEASONAL` |

**지금 미리 넣지 않기로 한 이유**: 쓰는 화면이 없는 상태에서 선행 추가했다가 되돌린 전례가 있습니다
(위시 폴더 코드 — [issue/2026-08-05-wish-api-contract-mismatch.md](../issue/2026-08-05-wish-api-contract-mismatch.md)).
검색/개인화 화면 작업의 **일부로** 추가하세요.

- 단, `ListType` 확장은 이미 워킹트리에 미커밋으로 존재합니다 → [problem/uncommitted-working-tree.md](../problem/uncommitted-working-tree.md)
- `PERSONALIZED`를 실제로 호출하기 전에 백엔드 `isWished` 버그 확인 필수 → [problem/personalized-iswished-backend-bug.md](../problem/personalized-iswished-backend-bug.md)
