# 자잘한 정리 항목

- **최종 확인**: 2026-08-20 (전부 코드에서 재확인)

---

## 1. `layout.tsx`의 미사용 폰트 변수

[layout.tsx](../../src/app/layout.tsx)에 `geistSans`/`geistMono`가 선언만 되고 쓰이지 않습니다(실제 적용 폰트는 `pretendard`).
create-next-app 보일러플레이트의 잔재입니다. **lint 경고 2건의 원인**이기도 합니다.

- 의도한 게 아니라면 import까지 함께 제거

## 2. `image-with-fallback.tsx`의 `onLoadingComplete` deprecated

[image-with-fallback.tsx](../../src/shared/ui/image-with-fallback/image-with-fallback.tsx)의 `onLoadingComplete`는 Next.js가 deprecated 처리했고 `onLoad` 사용을 권고합니다.

- 테스트 실행 시 경고가 출력됩니다
- Next 메이저 업그레이드에서 제거될 수 있으니 그 전에 `onLoad`로 교체

## 3. `env.frontendUrl` 미사용

[env.ts](../../src/shared/config/env.ts)에 `frontendUrl`이 선언만 되어 있고 어디서도 참조되지 않습니다.

- OIDC 리다이렉트용으로 넣어둔 값으로 보입니다. 쓸 곳이 없으면 제거, 쓸 예정이면 어디서 쓸지 주석으로 남기세요

## 4. reduced motion 전역 처리

축소 검색바는 `useReducedMotion()`으로 개별 대응했습니다([issue/2026-08-05-search-bar-header-collapse.md](../issue/2026-08-05-search-bar-header-collapse.md)).
애니메이션이 늘어나면 컴포넌트마다 반복하지 말고 `<MotionConfig reducedMotion="user">`로 전역 처리하세요.
