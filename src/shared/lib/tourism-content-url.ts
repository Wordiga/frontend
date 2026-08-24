/** 콘텐츠 상세 페이지 경로. */
export function getTourismContentDetailPath(contentId: string) {
  return `/contents/${contentId}`;
}

/**
 * 콘텐츠 상세 페이지를 새 탭으로 엽니다.
 * `noopener`로 새 탭이 `window.opener`를 통해 원래 탭에 접근하지 못하게 막습니다.
 */
export function openTourismContentDetail(contentId: string) {
  window.open(
    getTourismContentDetailPath(contentId),
    "_blank",
    "noopener,noreferrer",
  );
}
