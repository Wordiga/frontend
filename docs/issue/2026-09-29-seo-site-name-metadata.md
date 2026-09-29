# SEO 개선 — 사이트명 한글화와 Next 메타데이터 함정

- **작업일**: 2026-09-28 ~ 29 (PR #15 일부, PR #16)
- **관련 커밋**: `3d25289`(관광지 상세 서버 메타데이터), `de65a98`(사이트명·JSON-LD·사이트맵), `a4604e9`(워크숍 표기 통일)
- **관련 코드**: [site.ts](../../src/shared/config/site.ts), [app/layout.tsx](../../src/app/layout.tsx), [(main)/layout.tsx](<../../src/app/(routes)/(main)/layout.tsx>), [contents/[contentId]/page.tsx](<../../src/app/(routes)/contents/[contentId]/page.tsx>), [opengraph-image.tsx](../../src/app/opengraph-image.tsx), [sitemap.ts](../../src/app/sitemap.ts), [robots.ts](../../src/app/robots.ts)
- **규칙 요약**: CLAUDE.md "SEO metadata" 절 (이 문서는 그 규칙의 "왜"입니다)
- **후속 기록**: KTO 호출 문제 → [2026-09-29-seo-server-fetch-kto-quota.md](2026-09-29-seo-server-fetch-kto-quota.md), Search Console 등록 → [../done/2026-09-29-search-console-setup.md](../done/2026-09-29-search-console-setup.md)

---

## 목표

- 구글 검색 결과의 **사이트명과 제목을 한글("워디가")**로 노출
- 관광지 상세처럼 검색 유입이 중요한 페이지에 **페이지별 제목·설명·공유 이미지** 제공
- 개인 페이지는 검색에서 제외하고, **목 사이트는 계속 전체 차단**

## 이전 상태

- 모든 페이지가 루트 레이아웃의 공통값(제목 "Wordiga", 설명 1줄)만 썼습니다. OG 이미지와 사이트맵은 없었습니다.
- 관광지 상세는 전체가 클라이언트 컴포넌트라 서버 HTML에 장소 정보가 없었습니다(`h1` 0개, 공통 제목).
- `<html lang="en">`이었습니다.

## 구현 요약

| 항목                     | 내용                                                                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| 사이트 정보 한 곳에 모음 | `shared/config/site.ts`: 사이트명 "워디가", 제목, 설명, 주소, 대표 이미지 경로, 공통 `openGraph`, `NO_INDEX_METADATA`           |
| 제목 체계                | 루트 템플릿 `%s \| 워디가`. 페이지는 페이지명만 넘깁니다(예: "이용약관" → "이용약관 \| 워디가").                                |
| 사이트명 신호            | JSON-LD `WebSite`(`name` "워디가", `alternateName`), `og:site_name` "워디가 (Wordiga)", 한글 제목. 세 곳을 일관되게 맞췄습니다. |
| 홈                       | JSON-LD, canonical, `og:url`, 임시 대표 이미지(`opengraph-image.tsx`, 빌드 시 1회 생성)                                         |
| 관광지 상세              | 서버 컴포넌트 `page.tsx`에서 `generateMetadata`, 화면은 `content-detail-page.tsx`(클라이언트)로 분리                            |
| 검색 제외                | 내 일정, 위시리스트, 로그인 콜백, 마이페이지, 쇼케이스                                                                          |
| 사이트맵                 | 홈과 약관만(API 호출 0회). 관광지 상세는 KTO 호출 한도 때문에 제외                                                              |
| 표기                     | 표준어 "워크숍"으로 통일(SEO 문구와 화면·약관 문구 모두)                                                                        |

## 함정 1 — 자식 페이지의 `openGraph`는 부모를 "대체"합니다

Next 메타데이터는 `openGraph` 같은 중첩 객체를 **병합하지 않고 통째로 바꿉니다.** 이번 작업에서 실제로 두 번 겪었습니다.

1. **모든 하위 페이지의 `og:url`이 홈 주소가 됨:** 루트 레이아웃에 `openGraph.url: "/"`를 두자, 자기 `openGraph`가 없는 약관·마이페이지 등이 이것을 그대로 물려받았습니다. 공유 서비스는 이 링크들을 전부 홈으로 취급할 수 있습니다.
   → 루트에서 `url`을 빼고, 홈은 `(main)/layout.tsx`, 상세는 페이지에서 각자 넣었습니다.
2. **대표 이미지가 사라짐:** 홈 전용 `openGraph`를 정의하자 루트의 `opengraph-image`가 빠졌습니다. 상세 페이지도 장소 사진이 없으면 이미지가 비었습니다.
   → `SITE_OG_IMAGE`를 상수로 두고, `openGraph`를 정의하는 페이지가 직접 넣습니다(상세는 `firstImage ?? SITE_OG_IMAGE`).

**규칙:** 페이지에서 `openGraph`를 정의하면 `...SITE_OPEN_GRAPH`를 펼치고, `url`과 `images`를 직접 채웁니다.

## 함정 2 — 클라이언트 페이지에는 `metadata`·JSON-LD를 넣을 수 없습니다

메인 `page.tsx`는 `"use client"`라 `metadata`를 export할 수 없습니다. 구글은 사이트명용 JSON-LD를 **홈에만** 두도록 권장합니다.
→ 홈만 감싸는 **route group 레이아웃** `app/(routes)/(main)/layout.tsx`(서버 컴포넌트)를 만들어, JSON-LD와 홈 전용 메타데이터를 여기에 뒀습니다. 페이지 코드는 건드리지 않았습니다.

JSON-LD는 `JSON.stringify(...).replace(/</g, "\\u003c")`로 넣습니다. 문자열 안의 `</script>`에서 태그가 끊기지 않게 하기 위해서입니다.

## 함정 3 — Next 16은 메타데이터를 "스트리밍"합니다

`generateMetadata`가 있으면 Next 16은 화면을 먼저 보내고 메타데이터를 나중에 `<body>`에 붙입니다. 요청한 쪽이 누구냐에 따라 다릅니다.

| 요청                                                                  | 메타데이터 위치                                                 |
| --------------------------------------------------------------------- | --------------------------------------------------------------- |
| 일반 브라우저, **Lighthouse**(일반 모바일 크롬 UA로 요청)             | `<body>`(스트리밍)                                              |
| 구글봇                                                                | `<body>`. JS를 실행해 읽으므로 문제없다고 Next 문서에 적혀 있음 |
| **카카오톡**(UA에 `facebookexternalhit` 포함), 페이스북, 네이버(Yeti) | `<head>`(HTML-limited 봇 목록)                                  |
| **다음(Daumoa)**                                                      | 기본 목록에 없음 → `<body>`                                     |

- **Lighthouse SEO의 `meta-description` 실패는 이 때문에 생기는 착시입니다.** 실제 크롤러에는 영향이 없습니다.
- 다음 검색 노출이 중요해지면 `next.config.ts`의 `htmlLimitedBots`에 Daumoa를 추가하는 것을 검토합니다.

## 함정 4 — 오래된 stash를 그대로 적용하면 사고가 납니다

9/15에 만든 SEO stash를 PR #15 머지 후의 `develop`에 적용하자 `app/layout.tsx`에서 충돌이 났습니다. stash를 그대로 받았다면 생겼을 문제는 세 가지였습니다.

1. **빌드 실패:** PR #15에서 지운 `pretendard` 폰트 선언과 `cn`을 다시 참조
2. **목 사이트 색인 허용:** `robots: { index: true }` 고정으로 목 모드 차단이 사라짐
3. **상세 제목 중복:** 템플릿 도입 후에도 상세가 `"장소 | Wordiga"`를 넘겨 "장소 \| Wordiga \| 워디가"가 됨

→ 현재 코드를 기준으로 충돌을 풀고, stash에서는 **의도(한글 사이트명, 템플릿, JSON-LD, noindex layout)만** 옮겨 담았습니다. 오래된 stash나 브랜치를 살릴 때는 "그사이 지워지거나 바뀐 것"을 먼저 확인해야 합니다.

## 목 모드 검색 차단 (유지해야 하는 것)

목 모드 배포(디자이너 검수용)는 실제 서비스와 이름이 같아, 검색에 잡히면 사용자가 착각할 수 있습니다. 두 겹으로 막습니다.

- `app/robots.ts`: 목 모드면 `Disallow: /`
- 루트 레이아웃: 목 모드면 모든 페이지 `noindex, nofollow`

검증: `NEXT_PUBLIC_USE_MOCK_API=true`로 빌드하면 `robots.txt`가 전체 차단되고, 모든 페이지가 `noindex`인지 확인합니다.

## 배포 환경변수는 경로마다 다른 곳에서 옵니다

사이트 주소는 기존에 정의만 돼 있던 `NEXT_PUBLIC_FRONTEND_URL`을 처음으로 사용합니다(`env.frontendUrl`). **`NEXT_PUBLIC_*` 값은 빌드할 때 박히므로**, 배포 경로별로 어디서 들어가는지 알아야 합니다.

| 배포 경로               | 값을 읽는 곳                                                                                                                | 현재 상태                                    |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| CD (운영, AWS) `cd.yml` | AWS SSM Parameter Store `/wordiga/prod/frontend`. 단, 이 값은 읽지 않아 **Dockerfile 기본값 `https://wordiga.site`**가 쓰임 | 도메인을 바꿀 때만 `cd.yml`에 읽기 단계 추가 |
| CD-KCL `cd-kcl.yml`     | **GitHub Variables**                                                                                                        | 비밀값이 아니라 Secrets가 아닌 Variables     |
| 목 미리보기 (Vercel)    | Vercel 프로젝트 환경변수                                                                                                    | 목 모드는 검색 차단이라 영향 작음            |

CI가 설정 안 된 변수를 빈 문자열로 넘기면 `new URL("")`에서 빌드가 깨집니다. 그래서 `env.ts`는 `??`가 아니라 `||`로 기본값을 줍니다.
**새 `NEXT_PUBLIC_*` 변수를 추가할 때는 위 세 곳을 모두 확인합니다.**

## 검증 방법 (재현용)

운영과 같은 조건으로 빌드한 뒤 봇 UA로 HTML을 받아 확인했습니다.

```bash
NEXT_PUBLIC_USE_MOCK_API=false NEXT_PUBLIC_FRONTEND_URL=https://wordiga.site pnpm build && pnpm start
curl -s -A "facebookexternalhit/1.1" http://localhost:3000/ | grep -oE '<title>[^<]*</title>|og:(site_name|url|image)" content="[^"]*"'
```

- 확인 항목: 페이지별 `<title>`, `robots`, canonical, `og:site_name`·`og:locale`·`og:url`·`og:image`, 홈 JSON-LD, `robots.txt`, `sitemap.xml`
- 관광지 상세는 실 API가 필요해서, 요청 수를 세는 가짜 백엔드로 대신했습니다([KTO 문서](2026-09-29-seo-server-fetch-kto-quota.md) 참고).

## 남은 것

- 디자이너 대표 이미지(1200×630)를 받으면 `src/app/opengraph-image.tsx`를 지우고 같은 위치에 `opengraph-image.png`로 교체합니다.
- 사이트명 반영 여부는 구글이 정합니다. 몇 주 뒤 "워디가" 검색 결과로 확인합니다.
- 사이트맵에 관광지 상세를 넣으려면 KTO 호출 한도 때문에 반드시 하루 단위 캐시와 함께 설계해야 합니다.
