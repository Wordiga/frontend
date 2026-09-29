# 장바구니 저장 방식 전환 — 백엔드 반영 후 작업

- **작성**: 2026-09-06 (기획 지시를 그대로 기록. 세부·예외상황은 구현 시 논의 예정) · **최종 확인**: 2026-09-29
- **전제**: 백엔드에 아래 API/식별 방식이 반영된 후에 시작합니다. 그 전까지 장바구니는
  `zustand persist`(localStorage)만 씁니다 → [plan-cart-store.ts](../../src/entities/plan-draft/model/plan-cart-store.ts)
  (`widgets/plan-design` → `entities/tourism-content` → 지금은 `entities/plan-draft`로 이동,
  공개 API는 여전히 `items`/`addItem`/`removeItem` 세 가지). 2026-09-29 기준 호출부는
  `plan-cart-drawer.tsx`·`plan-design-detail-modal.tsx`(widgets/plan-design),
  `plan-draft-shortcut-banner.tsx`·`plan-cart-hydrator.tsx`(entities/plan-draft),
  `content-detail-page.tsx`(콘텐츠 상세)입니다

## 목표 저장 방식 (모티브: 커머스 서비스의 비회원 장바구니)

| 사용자   | 저장 위치                                                                         |
| -------- | --------------------------------------------------------------------------------- |
| 로그인   | 장바구니 전용 DB (계정 기준)                                                      |
| 비로그인 | 장바구니 전용 DB (`cookie-sid`로 비회원 식별), 로그인 시 `sid` 기준으로 자동 병합 |

흐름:

1. 프론트: 장바구니에 담기 시 `contentId`를 서버로 전송
2. 백엔드: 헤더의 `cookie-sid`로 비회원을 식별해 전용 DB에 저장
3. 이후 조회·추가·삭제는 전부 그 DB에 요청
4. 사용자가 로그인하면 `sid`를 식별해 그 비회원 장바구니를 계정에 자동으로 등록

## 프론트 전환 작업 (API가 준비되면)

`plan-cart-store.ts`의 공개 API(`items`/`addItem`/`removeItem`)를 좁게 유지해 둔 이유가
이 전환입니다 — 호출부(`plan-cart-drawer.tsx`, `plan-design-detail-modal.tsx`)는 그대로 두고
스토어 내부만 아래처럼 바꾸면 됩니다.

1. `items`를 로컬 상태가 아니라 서버 장바구니 조회(`useQuery`)로 채움
2. `addItem`/`removeItem`을 로컬 배열 조작이 아니라 서버 mutation 호출로 바꾸고,
   성공 시 쿼리 무효화(또는 낙관적 업데이트)
3. `cookie-sid` 발급·전송은 `shared/api/instance.ts`(비회원도 호출 가능해야 하므로
   `{ auth: false }` 호출 경로) 쪽에 붙는 게 자연스러워 보이나, 실제 헤더/쿠키 방식은
   백엔드 설계에 맞춰 확인 필요
4. localStorage(`plan-cart-storage`)에 남아있던 값은 최초 전환 시 그대로 버려도 되는지,
   서버로 한 번 마이그레이션해야 하는지 결정 필요

## 아직 논의되지 않은 예외상황

- 서버 장바구니가 가득 찬 상태(`MAX_CART_CONTENT_COUNT`)에서 다른 기기로 로그인하면?
- 비회원 장바구니의 만료(TTL)가 있는지
- `sid` 병합 시 로그인 계정에 이미 담긴 장소와 겹치면 어떻게 되는지 (합집합/덮어쓰기)

기획 지시 원문: "일단 예외상황이나 세부사항은 구현 시 논의할 예정."
