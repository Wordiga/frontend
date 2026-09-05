# 🟠 백엔드: `type=PERSONALIZED` 목록에서 `isWished`가 항상 `false`

- **발견**: 2026-08-19 · **최종 확인**: 2026-08-20
- **현재 실사용 영향 없음** — 프론트가 아직 `PERSONALIZED`를 호출하지 않습니다
- **기록 위치**: 백엔드 GitHub 이슈

---

## 내용

`GET /api/v1/tourism/contents`가 `type=PERSONALIZED` 분기를 탈 때 위시 조회 로직을 아예 건너뛰어,
로그인 상태에서도 모든 항목이 `isWished: false`로 내려옵니다.

`POPULAR`/`SEASONAL`은 정상입니다.

## 왜 지금 기록하나 — 켜는 순간 터집니다

개인화 추천 화면을 붙이는 순간, 그 화면의 하트는 **전부 빈 하트로 시작**합니다.
위시에 담아둔 콘텐츠인데도 빈 하트로 보이고, 사용자가 다시 누르면 이미 담긴 것을 또 담게 됩니다.

프론트는 목록 응답의 `isWished`를 유일한 출처로 삼고 있어([issue/2026-08-19-wishlist-cache-coherence.md](../issue/2026-08-19-wishlist-cache-coherence.md)),
프론트 쪽에서 우회할 방법이 없습니다.

## 할 일

- 개인화 추천 화면 착수 **전에** 백엔드 수정 배포 확인 → [checklist/backend-pending.md](../checklist/backend-pending.md)
- `TourismListType`에는 `PERSONALIZED`가 **아직 없습니다** — 쓰는 화면이 생길 때 그 작업의 일부로 추가합니다 ([types.ts](../../src/entities/tourism-content/model/types.ts))
