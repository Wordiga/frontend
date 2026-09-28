# `pages` 레이어 도입 계획 (보류)

- **작성**: 2026-09-28 · **상태**: 보류. 계획만 기록합니다.
- **보류 이유**: 프로젝트가 마무리 단계라, 파일 60~70개를 옮기는 비용에 비해 돌아올 유지보수 이득이 작습니다. 운영·확장을 계속하게 되면 이 문서대로 진행합니다.
- **관련**: [평가 결과 보고](2026-09-28-report.md)의 권고 4·5

## 왜 필요한가

FSD 규칙상 위젯끼리는 서로 import할 수 없는데, 한 화면은 대개 위젯 여러 개를 엮어야 합니다. 이 조립을 맡을 `pages` 레이어가 없어서, 조립 코드가 **위로는 app에, 아래로는 entities에** 흩어졌습니다.

| 증상                                     | 근거 (2026-09-28 측정)                                                                              |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------- |
| app 라우트 파일에 화면 로직이 쌓임       | 메인 130줄, 콘텐츠 상세 131줄, 일정설계 57줄 (CLAUDE.md 규칙은 "app은 라우트 조립만")               |
| 위젯이 사실상 페이지 역할                | 위젯 13개 중 8개가 라우트 하나에서만 쓰임                                                           |
| 위젯에서 쓰려고 UI를 entities로 내려보냄 | 레이어를 넘은 파일 이동 9건, 변경 결합도 1·2위 `tourism-content ↔ plan-design/plan-detail`(각 13회) |
| 규칙을 피하는 코드와 주석                | FSD 우회 주석 32건                                                                                  |

`pages` 레이어가 생기면 페이지가 위젯을 직접 엮을 수 있어, 위 증상이 같은 원인에서 함께 풀립니다.

**해결되지 않는 것**

- 헤더 검색바 슬롯 주입(탐색 실패 #10): 헤더는 모든 페이지가 공유하는 레이아웃이라 `pages` 레이어 밖입니다.
- 사용자 체감: 화면·성능·기능은 그대로인 순수 구조 작업입니다.

## 레이어 이름: `src/views`

Next.js는 `src/app`을 쓰는 프로젝트에서도 **`src/pages`가 있으면 Pages Router로 인식**합니다(`node_modules/next/dist/docs` src-folder 문서). 그래서 FSD 표준 이름을 그대로 쓸 수 없습니다.

| 방식                                                                 | 판단                                                                                                                                             |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`src/views` (권장)**                                               | 폴더 이동이 최소입니다. CLAUDE.md에 "views = FSD pages 레이어"라고 명시해야 합니다. Steiger가 이 이름을 표준 레이어로 인식하지 못할 수 있습니다. |
| FSD 공식 Next.js 구성 (루트 `app/` + 빈 루트 `pages/` + `src/pages`) | 라우트 파일 전체 이동, `proxy.ts` 위치, tsconfig·ESLint·Tailwind·Storybook 경로 변경이 필요합니다. 라우트가 `src` 밖으로 나가 오히려 헷갈립니다. |

## 현재 위젯의 사용처

```
여러 곳에서 쓰임 (widgets에 유지): main-header, main-footer, auth-modal,
                                   workshop-search-bar, tourism-content-carousel
라우트 하나 전용 (페이지로 흡수):  plan-design(/plan), plan-detail(/plans/[planId]), plan-list(/plans),
                                   wish-folder-list(/wishlist), wish-folder-detail(/wishlist/[folderName]),
                                   account-overview(/mypage), tourism-content-detail(/contents/[contentId]),
                                   policy(/policy/* 3개 라우트가 같은 화면)
```

## 단계

### 1단계: `views` 레이어 신설, app 조립 로직 이동 (필수, 소)

- ESLint `boundaries` 레이어 순서를 `app → views → widgets → features → entities → shared`로 바꿉니다. views도 아래 레이어를 공개 API(`index.ts`)로만 가져오고, views 슬라이스끼리는 import를 금지합니다. `check-file` 폴더명 규칙에 `src/views`를 추가합니다.
- 라우트마다 페이지 슬라이스를 만듭니다: `home`, `content-detail`, `plan-design`, `plan-list`, `plan-detail`, `wishlist`, `wish-folder`, `mypage`, `policy`, `login-callback`.
- app 라우트 파일은 연결만 남깁니다(`export default function Page() { return <HomePage />; }`). 서버 전용 코드(`generateMetadata` 등)는 app에 남깁니다.
- 옮길 것: 로그인 모달 상태, `LoginQueryWatcher`, 스토어 값 조합, 위젯 간 슬롯 연결(콘텐츠 상세의 `searchCardSlot`·`satisfactionSlot`·`relatedContentSlot`).
- `showcase`(디자인 확인용 343줄)는 범위에서 제외합니다.

### 2단계: 라우트 하나 전용 위젯 8개 흡수 (권장, 중)

- 각 위젯을 해당 페이지 슬라이스의 `ui/`, `model/`로 `git mv`합니다. 스토리 파일도 함께 옮깁니다.
- 가장 큰 것은 `plan-detail`(27파일)입니다. Windows lint-staged 명령줄 한도가 있으니 레이어별로 나눠 커밋합니다.
- 결과적으로 `widgets/`에는 여러 곳에서 쓰는 5개만 남습니다.

### 3단계: entities로 내려보낸 UI 되돌리기 (선택, 중)

- `entities/tourism-content/ui`의 상세 패널·상세 정보·갤러리·라이트박스·객실 목록·만족도 안내를 `widgets/tourism-content-detail`로 올립니다. 일정설계·일정상세·콘텐츠 상세 페이지가 각자 가져다 씁니다.
- `entities/tourism-content`는 데이터와 도메인 모델(카드 같은 작은 표시 단위 포함)에 집중하게 됩니다.

## 성공 기준

`node scripts/metrics/structure-metrics.mjs`와 [탐색 과제](navigation-tasks.md)로 전후를 비교합니다.

| 지표                                                     | 2026-09-28      | 목표                                        |
| -------------------------------------------------------- | --------------- | ------------------------------------------- |
| app 라우트 파일 줄 수 (showcase·`generateMetadata` 제외) | 130 / 131 / 57  | 각 15줄 이하                                |
| 라우트 하나 전용 위젯                                    | 8               | 0 (2단계 후)                                |
| FSD 우회 주석                                            | 32건            | 절반 이하                                   |
| 변경 결합도 `tourism-content ↔ plan-design/plan-detail`  | 13 · 13         | 3단계 후 몇 달 치 커밋으로 재측정           |
| 탐색 과제                                                | 8/10 (1회 측정) | 과제당 3회로 재측정. #10은 개선 대상이 아님 |

각 단계마다 린트, 타입 검사, 빌드, 스토리 테스트를 돌리고, 브라우저로 주요 흐름(메인 → 콘텐츠 상세 → 장바구니 → 일정설계 → 일정 생성·편집)을 확인합니다.

## 위험 요소

- **이동 규모**: 2단계만 파일 60~70개입니다. 기능 변경 없이 이동만 하는 커밋으로 분리해 리뷰 부담을 줄입니다.
- **동시 작업 충돌**: 다른 브랜치에서 같은 위젯을 고치고 있다면 먼저 머지한 뒤 시작합니다.
- **문서 경로**: handoff 문서와 탐색 과제 정답 경로가 대량으로 바뀝니다. 살아 있는 문서만 고치고, 날짜가 붙은 기록(`docs/issue`, `docs/done`)은 그대로 둡니다.

## 교훈 (목표 ① "프로젝트에 맞는 구조 찾기"에 대한 답)

Next.js App Router에 FSD를 적용할 때는 **처음부터 `pages`(또는 `views`) 레이어를 두어야 합니다.** 이 레이어 없이 시작하면 형제 import 금지 규칙이 화면 조립을 막아, 조립 코드가 app과 entities로 새어 나갑니다. 이번 프로젝트의 구조 비용 대부분이 이 한 가지 누락에서 나왔습니다.
