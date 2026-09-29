# ~~검색 결과 목록 화면~~ — 독립 화면으로는 계획 없음 (결정: 2026-09-05)

- **확인**: 2026-08-05 · **최종 확인**: 2026-09-05
- **결정**: 검색(키워드·필터) 결과를 보여주는 **독립 페이지는 만들지 않습니다.** 같은 목적의 필터링 기능은 [schedule-design-page.md](2026-09-07-schedule-design-page.md)(일정설계 페이지)에 흡수해서 구현합니다.
- **백엔드**: 이미 구현됨 — `GET /api/v1/tourism/contents`의 `keyword`/`contentTypeId`/`lDongSignguCd` 필터 + `hasNext` 페이지네이션. 아래 내용은 이 API를 그대로 재사용하므로 일정설계 페이지의 필터링 기능을 만들 때 참고 자료로 남겨둡니다.

---

## 현재 상태

메인화면은 `POPULAR`/`SEASONAL` 캐러셀 2개만 쓰고, 응답의 `page`/`hasNext`를 사용하지 않습니다.
검색 결과를 독립된 목록 화면으로 보여줄 계획은 없고, 일정설계 페이지 안의 필터링 기능으로 구현될 예정입니다.

## 이 화면을 만들 때 함께 넓혀야 할 타입

프론트 `TourismContentListParams`/`TourismListType`이 백엔드보다 좁습니다.

| 구분       | 백엔드 실제                                                                | 프론트                |
| ---------- | -------------------------------------------------------------------------- | --------------------- |
| 파라미터   | `referenceContentId`, `capacitySatisfied`, `participantCount`, `ageGroups` | 없음                  |
| `ListType` | `POPULAR`, `SEASONAL`, `PERSONALIZED`, `RELATED`                           | `POPULAR`, `SEASONAL` |

**지금 미리 넣지 않기로 한 이유**: 쓰는 화면이 없는 상태에서 선행 추가했다가 되돌린 전례가 있습니다
(위시 폴더 코드 — [issue/2026-08-05-wish-api-contract-mismatch.md](../issue/2026-08-05-wish-api-contract-mismatch.md)).
검색/개인화 화면 작업의 **일부로** 추가하세요.

- **2026-09-05 진행**: 이 표의 파라미터 확장(`capacitySatisfied`·`participantCount`·`ageGroups`)은 일정설계 화면 작업의 일부로 **완료**했습니다. `ListType`은 `RELATED`까지 반영돼 있고 `PERSONALIZED`만 남았습니다
- `PERSONALIZED`를 실제로 호출하기 전에 백엔드 `isWished` 버그 확인 필수 → [problem/personalized-iswished-backend-bug.md](2026-09-21-personalized-iswished-backend-bug.md)
