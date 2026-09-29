# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project overview

- Next.js 16.3 (App Router), React 19, TypeScript, Tailwind CSS v4
- Architecture: Feature-Sliced Design (FSD)
- Server state: TanStack Query · Client state: Zustand
- Backend: separate Spring REST API; endpoint specs arrive as markdown docs from the backend developer
- Design: designer builds screens/components in Figma and hands them off; UI primitives come from shadcn/ui (`npx shadcn add {component}`)

## Commands

- `pnpm dev` — start dev server (uses Turbopack rules from `next.config.ts`, e.g. SVG → React component via `@svgr/webpack`)
- `pnpm build` / `pnpm start` — production build / serve
- `pnpm lint` — ESLint (flat config: `eslint-config-next` core-web-vitals + typescript, `eslint-plugin-storybook`, plus project-specific rules — see "FSD architecture" and "Naming conventions" below). Runs automatically on staged files via husky + lint-staged on every commit.
- `pnpm storybook` / `pnpm build-storybook` — Storybook 10 (Vite builder) on port 6006
- `pnpm chromatic` — visual regression via Chromatic (`pnpm dlx chromatic`)
- `node scripts/vendor-pretendard-font.mjs <extracted npm pretendard package dir> [LICENSE.txt]` — refresh the Pretendard Variable **dynamic subset** (92 `unicode-range` woff2 pieces in `src/shared/assets/fonts/pretendard-dynamic-subset/`) and regenerate `src/shared/styles/pretendard.css` with the project's `ascent-override`/`descent-override`. Never hand-edit that CSS. Don't swap in static-weight Pretendard files: the design tokens use weight 550, which only the variable font renders.
- `pnpm build:tokens` — regenerate design tokens: `scripts/split-tokens.mjs` then `scripts/sd-tokens-config.mjs --verbose` (Style Dictionary, reads `tokens/sd-*.json`, writes Tailwind v4 `@theme inline` CSS variables into `src/shared/styles/globals.css`)
- Tests run through Storybook's Vitest addon (`vitest.config.ts` wires `storybookTest` + Playwright/Chromium as a browser project) — there is no separate unit-test script; story files under `src/**/*.stories.tsx` are the tests. To run a single story's tests, target it via Vitest's `--project storybook` / filename filtering rather than a package.json script.

## Version-drift warning

Package versions in this repo (Next.js 16, Zustand 5, TanStack Query 5, shadcn CLI) may be newer than what's in your training data, with breaking API changes. Before writing code against any of them:

- **Next.js**: read the relevant guide under `node_modules/next/dist/docs/` first; heed deprecation notices.
- **Zustand**: no bundled docs — check the version in `package.json`, then read `node_modules/zustand/index.d.ts` / `react.d.ts` for actual signatures. Follow the style already used in `src/entities/auth/model/auth-store.ts` rather than mixing in older `create()` patterns.
- **TanStack Query**: check `@tanstack/react-query`'s version, then confirm `useQuery`/`useMutation` signatures in `node_modules/@tanstack/react-query/build/**/*.d.ts` — don't use pre-v5 positional-argument syntax.
- **shadcn/ui**: this is a code-copy tool, not a versioned dependency. Never hand-write/reimplement a shadcn component — always add/update via `npx shadcn@latest add {component}`, respecting `components.json` (`style: base-nova`, `baseColor: neutral`, aliases under `@/shared/ui`, `@/shared/lib`, etc.). Match the pattern of components already installed in `src/shared/ui/` rather than remembered older `cva` idioms.

## FSD architecture

Dependency direction is one-way: `app → widgets → features → entities → shared`. Lower layers never import from higher layers.

```
src/
  shared/     # no domain knowledge: api client, ui primitives, lib, config, styles, assets
  entities/   # domain models (auth, tourism-content, ...)
  features/   # single user actions (auth-login, auth-logout, toggle-wishlist, ...)
  widgets/    # composed screen blocks combining entities/features (auth-modal, tourism-content-carousel, ...)
  app/        # Next.js App Router — route composition only, no business logic
```

**No cross-slice imports within the same layer.** `entities/*`, `features/*`, and `widgets/*` slices must not import sibling slices in the same layer (e.g. `entities/auth` importing `entities/tourism-content`, or `features/auth-login` importing `features/auth-logout`). If two slices need to be combined, the composition belongs one layer up (two entities combined → in a feature; two features combined → in a widget). The `shared` layer is the exception — it's organized by segment (`api`, `lib`, `config`), not by slice, so internal cross-references there (e.g. `shared/api/instance.ts` importing `shared/lib/token-storage.ts`) are fine.

**Import other slices only through their public API.** Every `entities/*`, `features/*`, and `widgets/*` slice has an `index.ts`; code outside a slice imports `@/entities/plan`, never `@/entities/plan/model/types`. When another layer needs something new from a slice, add it to that slice's `index.ts`. Inside a slice, keep using relative paths. `shared` is imported by segment (`@/shared/ui/button`), as before.

**Entity-to-entity exception: `@x` files.** When an entity genuinely needs another entity's _type_ (e.g. `entities/plan-draft`'s cart holds `TourismContentSummary`), the owning slice exposes it in `@x/{consumer-slice}.ts` (`entities/tourism-content/@x/plan-draft.ts`) and the consumer imports that exact file. ESLint allows only the consumer named in the filename. Keep `@x` files type-only; if you need more than types, the two entities probably belong together or the logic belongs in a feature.

All of the rules above are enforced by `eslint-plugin-boundaries` in `eslint.config.mjs` (`boundaries/dependencies`), not just documented — a violation fails `pnpm lint` and the pre-commit hook.

### API calls

- All requests go through `api.get/post/patch/delete` in `src/shared/api/instance.ts` — never call `fetch` directly from components or hooks. It attaches the `Authorization: Bearer` header (from `shared/lib/token-storage.ts`) unless called with `{ auth: false }`, and centrally handles 401s (clears the token, redirects to `/login`) — don't add per-call 401 handling.
- Decide **entities vs. features** for new API code by reuse scope:
  - `entities/{domain}/` — data reused across multiple screens/features (e.g. fetching a domain object itself). Structure: `model/types.ts` → `api/{domain}-api.ts` (raw calls) → `api/{domain}-queries.ts` (query-key factory + `useQuery`/`useMutation`).
  - `features/{action}/` — a call scoped to one specific user action combining multiple domains, not reused elsewhere (e.g. "generate AI itinerary", "create quote"). Same internal structure, but lives under `features/{action}/` instead of `entities/`.
  - If it's ambiguous which one applies, ask before writing code rather than guessing.
- Auth is OIDC social login (Google/Kakao), redirect-based. The backend issues its own JWT, sent as `Authorization: Bearer` and currently stored via `shared/lib/token-storage.ts` (localStorage today; see security roadmap below for the httpOnly-cookie migration this abstraction exists for).
- Access control is login-only (JWT valid or not) — there is no role system. Auth-only screens are wrapped in `entities/auth/ui/auth-guard.tsx`.

### State management split

- **Zustand** — only client state multiple components need synchronously (e.g. auth status via `entities/auth/model/auth-store.ts`). Never mirror server data into Zustand.
- **TanStack Query** — all server state (anything from the backend), regardless of whether the call lives in `entities` or `features`.

### Backend integration

New backend API docs (markdown, delivered separately by the backend developer) drive new `entities/{domain}` or `features/{action}` folders following the pattern above. Don't invent fields not present in the spec; ask first if the spec is incomplete or the entities-vs-features placement is unclear.

Security hardening roadmap (drives where future backend changes land on the frontend):

| Priority | Item             | Frontend touch point                                                                                                                        |
| -------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| P0       | HTTPS            | `shared/config/env.ts` (`apiBaseUrl`) only                                                                                                  |
| P1       | httpOnly cookies | make `shared/lib/token-storage.ts` a no-op; remove manual `Authorization` header + add `credentials: 'include'` in `shared/api/instance.ts` |
| P2       | Refresh tokens   | add refresh/retry logic to the 401 handler in `shared/api/instance.ts`                                                                      |
| P3       | CSP header       | no frontend code change (deploy config)                                                                                                     |

**P1 gap not yet in the table above:** `entities/auth/model/auth-store.ts`'s `isAuthenticated`/`hydrate()` currently derive login state by checking whether `token-storage.ts` returns a token. Once P1 makes `token-storage.ts` a no-op, that check will always resolve to `false` and silently break auth state app-wide. When P1 lands, `hydrate()`/`isAuthenticated` must switch to deriving login state from an authenticated call (e.g. `GET /api/v1/me` via `entities/auth/api/auth-api.ts`) instead of local storage presence.

### UI 프리미티브 (shared/ui)

- `src/shared/ui/`에 이미 있는 프리미티브(`Button`, `Input`, `Label` 등)를 두고 raw `<button>`/`<input>`/`<label>`을 새로 쓰지 않는다. 모양이 기존 variant와 다르면 `className`으로 오버라이드하거나(`cn`이 tailwind-merge 기반이라 나중에 오는 클래스가 충돌하는 유틸리티를 안전하게 덮어씀) `Button`에 `render` prop으로 다른 엘리먼트를 넘긴다 — 컴포넌트 자체를 손으로 다시 만들지 않는다.
  - `eslint.config.mjs`의 `no-restricted-syntax` 규칙이 `src/shared/ui/**`와 스토리 파일을 제외한 모든 곳에서 raw `<button>`/`<input>`/`<label>`을 에러로 잡는다. 새 UI 프리미티브를 shadcn으로 추가했다면(`npx shadcn add`) 그 프리미티브가 감싸는 태그도 이 규칙에 추가하는 걸 고려한다.
  - `role="button"` + 수동 `onKeyDown`(Enter/Space) 조합으로 클릭 가능한 `<div>`/`Card`를 만드는 것도 피한다 — `Button`의 `render` prop이 이미 이 처리를 해준다.
  - `Button`처럼 상태(hover/active/disabled)에 따라 배경색이 JS로 조건부 적용되는 곳에 `variant="ghost"`(또는 다른 variant)를 쓸 때는, 실제 마우스 hover 시 variant의 기본 `hover:bg-*`가 조건부 배경과 충돌해 깜빡일 수 있다 — 조건부 클래스 쪽에도 명시적으로 `hover:bg-*`를 같이 지정해 무력화한다(`plan-design-map-marker.tsx`의 마커 버튼 참고).

### SEO metadata

- Site name, title, description, URL, and the shared OG image path live in `src/shared/config/site.ts`. Change wording there only; copy uses "워크숍" (not "워크샵").
- The root layout sets a title template (`%s | 워디가`), so pages pass just the page name as `title`.
- A page that defines `openGraph` **replaces** the parent's whole `openGraph` (no merge). Always spread `SITE_OPEN_GRAPH` and set `url`/`images` yourself (fall back to `SITE_OG_IMAGE`). Don't put `openGraph.url` in the root layout: every child would inherit the homepage URL.
- Login-only or dev-only screens export `NO_INDEX_METADATA`. Mock-mode builds are noindex site-wide (root layout + `robots.ts`); keep that branch.
- `sitemap.ts` lists static pages only. Don't add tourism-content detail URLs without a cached design (they cost KTO API quota).

### Design tokens

- Designer delivers a `token.css`; only update the corresponding CSS variables in `src/shared/styles/globals.css` (also regenerable via `pnpm build:tokens` from `tokens/sd-*.json`) — don't touch the components that consume them.
- Never hardcode colors/spacing/radius in components; always reference the `globals.css` token variables. New shadcn components must be wired to use project tokens, not Tailwind's default palette.
- Don't freelance layout/component design — implement the Figma spec/handoff as given.

## Naming conventions

Enforced by `eslint-plugin-check-file` (files/folders) and `@typescript-eslint/naming-convention` (identifiers) in `eslint.config.mjs` — not just documentation.

- **Directories/slices**: kebab-case everywhere (`auth-login`, `tourism-content`, `toggle-wishlist`, ...).
- **Files**: kebab-case (`auth-guard.tsx`, `use-oauth.ts`, `tourism-content-card.tsx`, ...), including `.stories.tsx` files. Exception: `src/app/**` folder _names_ follow Next.js App Router syntax instead (route groups `(routes)`, dynamic segments `[id]`, etc.) — its reserved filenames (`page.tsx`, `layout.tsx`, ...) are already lowercase and pass the same kebab-case filename rule.
  - Segment files that pair a domain/action with a role use a hyphen, not a dot: `{domain}-store.ts`, `{domain}-api.ts`, `{domain}-queries.ts` (e.g. `auth-store.ts`, `wishlist-api.ts`) — never `auth.store.ts`.
- **Components / types**: PascalCase (`AuthGuard`, `TourismContentCard`, `AuthUser` interface).
- **Functions, hooks, variables**: camelCase, hooks and hook-like stores prefixed with `use` (`useOAuth`, `useToggleWishlist`, `useAuthStore`).
- Object-literal property names and imported identifiers are not checked (API response fields must match the backend spec verbatim; external package exports aren't ours to rename).
- Storybook story files (`*.stories.tsx`) are exempt from the identifier-naming rule — Storybook's own convention uses underscores in exported story names for display labels (e.g. `Button_Icon`, `No_Image`).

## Git 커밋 메시지 작성 규칙

- **배경**: 왜 이 변경이 필요한지 핵심만 최대 1줄로.
- **변경 내용**: 컴팩트한 불릿 나열 — 긴 문단 설명 금지.
- **테스트/검증 결과는 커밋 메시지에 쓰지 않는다.** 대화 응답으로 이미 전달했으면
  그걸로 충분하고, 꼭 기록이 필요하면 관련 `docs/` 파일에만 남긴다.
- **Windows에서는 한 커밋에 JS/TS 파일이 약 80개를 넘으면 pre-commit 훅(lint-staged → `eslint --fix`)이
  명령줄 길이 제한으로 실패한다**(깨진 한글로 "명령줄이 너무 깁니다" 출력). `--no-verify`로 건너뛰지 말고,
  레이어별로 나눠 커밋한다. 각 커밋 시점에도 빌드가 깨지지 않는 순서로 나눈다(예: `index.ts` 추가를 먼저,
  린트 규칙 강제를 마지막에).

## Priorities when working here

1. Don't guess at unclear API or design specs — ask first.
2. Respect FSD layer direction and the no-sibling-import rule within a layer.
3. No hardcoded style values that bypass design tokens.
4. All API calls go through `shared/api/instance.ts`.
5. Follow the naming conventions above for new directories, files, and identifiers.
6. Never write raw `<button>`/`<input>`/`<label>` outside `shared/ui` — use the existing `Button`/`Input`/`Label` (enforced by ESLint, see "UI 프리미티브" above).
