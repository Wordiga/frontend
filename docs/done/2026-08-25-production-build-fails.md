# 🔴 `pnpm build`가 `/login/callback`에서 실패 — 프로덕션 빌드 불가

> `done/` — 닫힌 항목입니다. **다시 열지 않기 위해** 남깁니다.
> **해결 (2026-08-25)**: `/login` 라우트 문제를 고치는 김에 권고대로 [login/callback/page.tsx](../../src/app/login/callback/page.tsx)를 `<Suspense>`로 감쌌습니다. `pnpm build` 통과 확인.

- **발견**: 2026-08-05 · **최종 확인**: 2026-08-20 (`login/callback/page.tsx`에 `<Suspense>` 없음)
- **영향**: **프로덕션 빌드를 아예 돌릴 수 없습니다.** 배포가 막힙니다

---

## 증상

```
useSearchParams() should be wrapped in a suspense boundary at page /login/callback
```

이 페이지가 `useSearchParams()`로 쿼리스트링(`token`)을 읽는데, 값이 빌드 시점에 알려지지 않아
Next.js가 `<Suspense>` 경계 없이는 정적 프리렌더링을 못 합니다.

## 왜 보류돼 있나

파일 주석에 이유가 적혀 있습니다 — **P1(httpOnly Cookie 전환) 때 이 페이지가 사라질 예정**이라,
곧 없어질 페이지를 고치는 대신 그대로 두기로 한 것입니다.
쿠키를 백엔드가 직접 심어주면 URL에 토큰을 노출할 필요가 없어지고, `useSearchParams()` 자체가 사라집니다.

## 문제는 그 사이의 비용

P1이 언제 올지 정해지지 않았는데, 그때까지 **프로덕션 빌드가 계속 막혀 있습니다.**
빌드가 안 되면 타입·번들 오류가 CI에서 걸러지지 않고, 배포 시점에야 드러납니다.

## 권고

`<Suspense>`로 감싸는 3줄 수정으로 지금 해소하고, P1에서 페이지째 정리하세요.
3줄은 버리게 되지만, 그 대가로 "빌드 가능" 상태를 되찾습니다.

```tsx
export default function Page() {
  return (
    <Suspense fallback={null}>
      <LoginCallback />
    </Suspense>
  );
}
```
