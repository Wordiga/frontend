"use client";

import { type RefObject, useEffect, useState } from "react";

interface Options {
  /** 스크롤 컨테이너. 주지 않으면 뷰포트 기준입니다. */
  root?: RefObject<HTMLElement | null>;
  /** 관찰을 켤지. 대상이 아직 없을 때 false로 두세요. */
  enabled?: boolean;
}

/**
 * 대상 요소가 스크롤 밖으로 나갔는지 알려줍니다.
 *
 * 네이버 지도식 "제목이 안 보일 만큼 스크롤하면 상단 헤더가 생긴다" 동작에
 * 씁니다. 스크롤 위치를 매 프레임 읽는 대신 `IntersectionObserver`를 쓰므로
 * 스크롤 핸들러가 필요 없습니다.
 *
 * 대상이 없으면(`enabled: false` 또는 ref 비어 있음) 항상 `false`입니다 —
 * "안 보인다"고 잘못 판단해 헤더가 튀어나오지 않게 하기 위해서입니다.
 */
export function useIsOutOfView(
  targetRef: RefObject<HTMLElement | null>,
  { root, enabled = true }: Options = {},
) {
  const [isOutOfView, setIsOutOfView] = useState(false);

  useEffect(() => {
    const target = targetRef.current;

    if (!enabled || !target) {
      setIsOutOfView(false);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setIsOutOfView(!entry.isIntersecting),
      { root: root?.current ?? null, threshold: 0 },
    );

    observer.observe(target);

    return () => observer.disconnect();
  }, [targetRef, root, enabled]);

  return isOutOfView;
}
