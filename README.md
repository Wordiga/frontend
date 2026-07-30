# Wordiga Frontend

Wordiga 프론트엔드 애플리케이션입니다. Next.js(App Router) 기반이며, 백엔드는 별도의 Spring REST API로 운영됩니다.

## Tech Stack

- **Framework**: Next.js 16.2 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4 (디자인 토큰 기반)
- **Architecture**: Feature-Sliced Design (FSD)
- **Server State**: TanStack Query
- **Client State**: Zustand
- **UI Primitives**: shadcn/ui
- **Testing / Docs**: Storybook 10 (Vitest addon 기반 테스트)

## Getting Started

### Requirements

- Node.js
- pnpm

### Install & Run

```bash
pnpm install
pnpm dev
```

[http://localhost:3000](http://localhost:3000) 에서 확인할 수 있습니다.

### Environment Variables

루트에 `.env` 파일이 필요합니다. 필요한 변수 목록은 `src/shared/config/env.ts`를 참고하세요.

## Scripts

| Command                | Description                                             |
| ---------------------- | ------------------------------------------------------- |
| `pnpm dev`             | 개발 서버 실행 (Turbopack)                              |
| `pnpm build`           | 프로덕션 빌드                                           |
| `pnpm start`           | 프로덕션 서버 실행                                      |
| `pnpm lint`            | ESLint 검사                                             |
| `pnpm storybook`       | Storybook 개발 서버 (포트 6006)                         |
| `pnpm build-storybook` | Storybook 정적 빌드                                     |
| `pnpm chromatic`       | Chromatic 비주얼 회귀 테스트                            |
| `pnpm build:tokens`    | 디자인 토큰(`tokens/sd-*.json`)으로부터 CSS 변수 재생성 |

커밋 시 husky + lint-staged로 `pnpm lint`(자동 fix) 및 prettier가 자동 실행됩니다.

## Project Structure

Feature-Sliced Design(FSD)을 따르며, 의존 방향은 단방향입니다: `app → widgets → features → entities → shared`

```
src/
  shared/     # 도메인 지식 없는 공통 코드: api 클라이언트, ui 프리미티브, lib, config, styles, assets
  entities/   # 도메인 모델 (auth, tourism-content, ...)
  features/   # 단일 사용자 액션 (auth-login, auth-logout, toggle-wishlist, ...)
  widgets/    # entities/features를 조합한 화면 블록 (auth-modal, tourism-content-carousel, ...)
  app/        # Next.js App Router — 라우트 구성만 담당, 비즈니스 로직 없음
```

같은 레이어 내 슬라이스 간 import는 금지되며(`shared` 제외), `eslint-plugin-boundaries`로 강제됩니다. 자세한 규칙은 [CLAUDE.md](./CLAUDE.md)를 참고하세요.

## Branching

`main`(배포) / `develop`(통합) 브랜치를 기준으로, `feat/*`, `ui/*`, `design/*` 등의 작업 브랜치에서 개발 후 `develop`으로 병합합니다.

## Documentation

- [CLAUDE.md](./CLAUDE.md) — 아키텍처, 컨벤션, API 연동 규칙 등 상세 가이드
- [AGENTS.md](./AGENTS.md) — Next.js 버전 관련 유의사항
