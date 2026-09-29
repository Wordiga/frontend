# ✅ `main-header` 스토리 테스트 3건이 깨져 있던 문제 — 해결됨

> **해결(2026-09-07, `afad17d`)**: `main-header.stories.tsx`에 `parameters.nextjs: { appDirectory: true }`를
> 붙여 App Router `useRouter`가 스토리에서도 마운트되게 했습니다. 아래는 발견 당시 기록입니다.

- **발견·최종 확인**: 2026-09-05
- **원인 위치**: 코드가 아니라 **스토리 설정**입니다

---

## 증상

```
pnpm vitest run --project=storybook src/widgets/main-header
→ Test Files 1 failed | Tests 3 failed
```

```
❯ useRouter next/dist/client/components/navigation.js:149
❯ useLogout src/features/auth-logout/model/use-logout.ts:14
❯ MainHeader src/widgets/main-header/ui/main-header.tsx:29
```

## 원인

`4acdab5`에서 헤더에 로그아웃 버튼을 붙이며 `MainHeader`가 `useLogout()`을 호출하게 됐는데,
`useLogout()`이 쓰는 `useRouter()`가 **스토리 환경에 준비돼 있지 않습니다.**
Storybook의 Next.js 라우터 목이 이 스토리에 적용되지 않은 상태입니다.

## 확인한 것 (2026-09-05)

일정설계 화면 작업 브랜치에서 처음 발견했지만, **그 작업과 무관합니다.**
변경분을 `git stash`로 전부 치운 clean 상태에서 같은 3건이 동일하게 실패합니다.
`main-header`·`auth-logout`은 해당 브랜치에서 건드리지 않았습니다.

## 할 일

`main-header.stories.tsx`의 `parameters`에 Storybook Next.js 라우터 목을 붙이면 됩니다
(`@storybook/nextjs-vite`의 `nextjs.navigation` 파라미터). 프로덕션 코드 수정은 필요 없습니다.
