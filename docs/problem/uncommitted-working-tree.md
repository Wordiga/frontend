# 🔴 위시 동기화 수정이 커밋되지 않은 채 워킹트리에만 있음

- **발견·최종 확인**: 2026-08-20 (`git status` / `git diff`)
- **영향**: `develop`에는 이 수정이 없습니다. 브랜치를 갈아타거나 clean하면 **작업이 사라집니다**

---

## 현재 미커밋 파일 4개

| 파일                                                                   | 내용                                                        |
| ---------------------------------------------------------------------- | ----------------------------------------------------------- |
| `src/entities/tourism-content/model/types.ts`                          | `TourismListType`에 `PERSONALIZED`·`RELATED` 추가           |
| `src/features/toggle-wishlist/model/use-toggle-wishlist.ts`            | 로컬 `useState` → `tourismContentKeys` 캐시 낙관적 업데이트 |
| `src/features/toggle-wishlist/ui/wishlist-button.tsx`                  | `initialWishlisted` 제거, `isWished` prop 표시              |
| `src/widgets/tourism-content-carousel/ui/tourism-content-carousel.tsx` | 위 변경에 맞춰 prop 전달                                    |

## 왜 문제인가

[issue/2026-08-19-wishlist-cache-coherence.md](../issue/2026-08-19-wishlist-cache-coherence.md)는 이 문제가 **해결됐다고** 기록하고 있지만,
실제로 `develop`(`9621363`)에 들어간 건 그 앞 단계(`774ec8e` — 타입에 `isWished` 추가 + 인증 헤더 첨부)까지입니다.
2차 재설계는 워킹트리에만 있습니다.

`PERSONALIZED` 타입 추가도 함께 묶여 있는데, 이건 **쓰는 화면이 없는 상태의 선행 추가**이고
백엔드에 `PERSONALIZED`에서 `isWished`가 항상 `false`로 오는 버그가 있습니다
→ [personalized-iswished-backend-bug.md](personalized-iswished-backend-bug.md)

## 할 일

1. 위시 동기화 수정 3파일 → 브랜치 따서 커밋·PR (예: `fix/wishlist-cache-coherence`)
2. `TourismListType` 확장은 **분리**할지 결정 — 쓰는 화면이 생길 때 그 작업의 일부로 넣는 편이 맞습니다
   (쓰는 화면 없이 미리 넣었다가 되돌린 전례: 위시 폴더 코드, [issue/2026-08-05-wish-api-contract-mismatch.md](../issue/2026-08-05-wish-api-contract-mismatch.md))
