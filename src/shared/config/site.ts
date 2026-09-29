import type { Metadata } from "next";

import { env } from "./env";

/**
 * 검색 결과·공유 미리보기에 쓰는 사이트 정보. 루트 레이아웃, 페이지별 메타데이터,
 * JSON-LD, OG 이미지, 사이트맵이 모두 여기 값을 씁니다 — 표기를 바꿀 때 이 파일만 고칩니다.
 *
 * 표기는 표준어 "워크숍"으로 통일합니다(2026-09-29 결정).
 */
export const SITE_NAME = "워디가";
export const SITE_NAME_WITH_BRAND = "워디가 (Wordiga)";
export const SITE_TITLE =
  "워디가 (Wordiga) - 충남지역 워크숍 AI 제안서 제작 서비스";
export const SITE_DESCRIPTION =
  "충남 지역 워크숍 계획과 AI 기반 맞춤형 제안서 자동 생성 서비스";
export const SITE_URL = env.frontendUrl;
/**
 * 사이트 대표 공유 이미지 경로(`app/opengraph-image.tsx`가 생성). 페이지에서 `openGraph`를
 * 새로 정의하면 부모의 이미지가 사라지므로, 그 페이지에서 이 경로를 직접 넣어야 합니다.
 */
export const SITE_OG_IMAGE = "/opengraph-image";

/**
 * 페이지별 `openGraph`에 펼쳐 넣는 공통값. Next는 자식 페이지의 `openGraph`를 부모와
 * 병합하지 않고 통째로 바꾸므로, 페이지에서 `openGraph`를 정의할 때 이 값을 함께 넣어야
 * 사이트명·언어가 빠지지 않습니다.
 */
export const SITE_OPEN_GRAPH = {
  siteName: SITE_NAME_WITH_BRAND,
  locale: "ko_KR",
  type: "website",
} satisfies Metadata["openGraph"];

/** 로그인 사용자 전용·개발용 화면처럼 검색에 나오면 안 되는 페이지용. */
export const NO_INDEX_METADATA = {
  robots: { index: false, follow: false },
} satisfies Metadata;
