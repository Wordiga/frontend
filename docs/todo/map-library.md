# 지도 라이브러리

- **확인**: 2026-08-05 · **최종 확인**: 2026-09-29 (변동 없음 — 콘텐츠 상세만 미도입)
- **결정 완료(2026-08-24)**: 카카오맵 사용.

---

백엔드 API 6·7·9가 모두 `mapx`/`mapy`(경도/위도)를 내려주는데, 프론트에 이를 렌더링할 수단이 없습니다.

## 필요한 화면

- ~~위시리스트 폴더 상세~~ — **구현 완료(2026-08-25)**. [wish-folder-detail-map.tsx](../../src/widgets/wish-folder-detail/ui/wish-folder-detail-map.tsx) 참고 (아래 "구현 메모")
- [콘텐츠 상세](tourism-content-detail-followups.md) — 단일 위치 표시. 화면 자체는 구현됨, **지도만 남음(유일하게 미도입인 화면)**
- ~~AI 일정 — 하루 동선 표시~~ — **구현 완료(2026-09-07)**: `/plans/[planId]`의 `plan-detail-map.tsx`(일자별 색 강조·전체 마커 범위 고정) + `/plan`의 지도. 마커 훅은 `use-kakao-map-markers.tsx`를 두 화면이 공유(원형 배지라 `yAnchor: 0.5` — 마커 위치 버그는 이 앵커부터 의심)

## 구현 메모 (2026-08-25, 위시 폴더 상세 화면)

이 문서가 언급하던 `test/kakao-map-offset` 브랜치는 **로컬에 git 저장소 자체가 없어 실제로는 참고하지 못했습니다** — 새로 작성했습니다.

- SDK 로더: [shared/lib/kakao-map-sdk.ts](../../src/shared/lib/kakao-map-sdk.ts) — `<script autoload=false>` 삽입 후 `kakao.maps.load`로 초기화, Promise 캐싱으로 1회만 로드.
- 최소 타입 선언: [shared/lib/kakao-maps.d.ts](../../src/shared/lib/kakao-maps.d.ts) (공식 `@types` 패키지 없음, 실제 쓰는 표면만 선언).
- 마커: `kakao.maps.CustomOverlay` + `react-dom/client`의 `createRoot`로 실제 React 컴포넌트를 마운트하는 방식 — Tailwind 토큰·기존 컴포넌트(`ImageWithFallback`)를 그대로 재사용할 수 있어, 마커 콘텐츠를 문자열/인라인 스타일로 직접 조립하지 않아도 됩니다. 이후 다른 화면(콘텐츠 상세, AI 일정)에서도 이 패턴을 재사용하세요.
- SSR 대응: `"use client"` + `containerRef`가 마운트된 이후(`useEffect`)에만 SDK를 로드하므로 별도 `dynamic(..., { ssr: false })` 불필요.
- SDK 로드 실패(네트워크 차단 등) 시 지도 영역에 안내 문구만 보여주고 나머지 화면은 정상 동작 — 검증 시 샌드박스 브라우저에서 `dapi.kakao.com`으로 나가는 요청 자체가 막혀 있어(네트워크 아웃바운드 제한으로 추정) 실제 지도 타일 렌더링은 확인하지 못했습니다. 로컬(`localhost:3000`, `.env`에 등록된 도메인)에서 직접 확인 필요.

## 남은 것

- ~~API 키 발급·도메인 등록 주체~~ — `.env`에 `NEXT_PUBLIC_KAKAO_MAP_APP_KEY`가 이미 있어 해결됨(발급 주체는 불명확하나 로컬 개발엔 지장 없음)
