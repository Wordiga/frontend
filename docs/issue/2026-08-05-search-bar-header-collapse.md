# 검색바가 헤더로 흡수되는 애니메이션 — 서로 다른 React 트리 간 상태 공유

- **구현**: 2026-08-05 (`6960ebf` 메인화면 구현)
- **관련 코드**: [hero-workshop-search-bar.tsx](../../src/widgets/workshop-search-bar/ui/hero-workshop-search-bar.tsx), [header-workshop-search-bar.tsx](../../src/widgets/workshop-search-bar/ui/header-workshop-search-bar.tsx), [search-bar-collapse-store.ts](../../src/widgets/workshop-search-bar/model/search-bar-collapse-store.ts)
- **관련**: [FSD 슬롯 주입](2026-08-05-fsd-slot-injection.md) · 좁은 화면 대응은 [checklist/planning-design-pending.md](../checklist/planning-design-pending.md) B-4·B-5

---

## 문제

히어로 검색바는 **페이지**(`app/(routes)/(main)/page.tsx`)에, 헤더는 **레이아웃**(`app/layout.tsx`)에 있습니다.
Next.js App Router에서 이 둘은 서로 다른 React 트리라 props로 상태를 전달할 수 없습니다.

## 설계

```
HeroWorkshopSearchBar (page)          HeaderWorkshopSearchBar (layout)
  │ useInView(ref, margin)                        │
  │ 검색바가 헤더 아래로 사라짐 감지                  │
  ▼                                               ▼
  setCollapsed(true) ──▶ search-bar-collapse-store ──▶ isCollapsed
                          (Zustand)                    AnimatePresence로 등장
```

### 왜 Zustand인가

CLAUDE.md는 "여러 컴포넌트가 동기적으로 필요한 클라이언트 상태"에만 Zustand를 쓰라고 규정합니다.
서버 데이터가 아닌 순수 화면 상태이고 트리를 가로질러야 하므로 정확히 이 경우에 해당합니다.
스토어를 `workshop-search-bar` 슬라이스 **내부**에 둬서 `shared`를 오염시키지 않았고, `MainHeader`는 스토어 존재조차 모릅니다.

### 왜 `useScroll`이 아니라 `useInView`인가

`useScroll`로 스크롤 위치를 추적하면 검색바 위치를 매 프레임 측정해야 해 **레이아웃 스래싱** 위험이 있습니다.
`useInView`는 IntersectionObserver 기반이라 스크롤 프레임에서 레이아웃을 읽지 않습니다.

```ts
const COLLAPSE_OFFSET = "-88px 0px 0px 0px"; // 헤더 h-16(64px) + 여유 24px
const isVisible = useInView(ref, { margin: COLLAPSE_OFFSET });
```

관측 영역 위쪽을 88px 깎아, 검색바가 헤더에 **완전히 가려지기 직전**에 전환됩니다.
두 검색바가 동시에 보이지 않으면서도 "사라지려고 할 때" 들어오는 타이밍입니다.

히어로 검색바는 화면을 벗어날 때 cleanup에서 상태를 되돌려, 다른 라우트에 축소 검색바가 남지 않게 합니다.

## 애니메이션

```tsx
<AnimatePresence initial={false}>
  {isCollapsed && (
    <motion.button
      initial={{ opacity: 0, y: -14, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -14, scale: 0.94 }}
      transition={{ type: "spring", bounce: 0.18, visualDuration: 0.32 }}
    />
  )}
</AnimatePresence>
```

- **스프링** — 스크롤로 왕복하며 중간에 끊길 수 있는 애니메이션이라 물리 기반이 자연스럽습니다. 업무용 서비스라 `bounce`는 0.18로 낮게 잡았습니다.
- **위에서 아래로(`y: -14`)** — 헤더 위쪽에서 내려앉는 방향
- **`initial={false}`** — 첫 렌더에서 진입 애니메이션이 튀지 않도록

## 함정 — Tailwind `-translate-x-1/2`와 Motion의 transform 충돌

가운데 정렬을 Tailwind `-translate-x-1/2`로 하면 Motion이 인라인 `transform`을 덮어써 충돌합니다.
그래서 **transform을 쓰지 않는 바깥 래퍼**로 위치를 잡고, 안쪽 `motion.button`만 애니메이션합니다.

```tsx
<div className="pointer-events-none absolute inset-x-0 hidden justify-center lg:flex">
  <AnimatePresence>{/* motion.button */}</AnimatePresence>
</div>
```

`pointer-events-none` 래퍼 + 버튼만 `pointer-events-auto`로, 투명 영역이 헤더 클릭을 가로채지 않게 했습니다.

## 접근성

`useReducedMotion()`으로 OS의 "동작 줄이기" 설정을 존중합니다.
활성화 시 `y`/`scale`을 빼고 짧은 페이드만 적용하며, 클릭 시 스크롤도 `smooth` → `auto`로 바뀝니다.
→ 애니메이션이 더 늘어나면 `<MotionConfig reducedMotion="user">` 전역 처리로 바꾸는 게 낫습니다([todo/minor-cleanups.md](../todo/minor-cleanups.md)).

## 의존성

`motion@12.43.0`. `framer-motion`이 아니라 `motion` 패키지이며, 클라이언트 컴포넌트에서는 `motion/react`로 import합니다.
