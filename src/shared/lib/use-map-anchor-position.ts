"use client";

import { type RefObject, useEffect, useState } from "react";

import type { LatLngLiteral } from "./use-kakao-map";

interface Options {
  mapRef: RefObject<kakao.maps.Map | null>;
  containerRef: RefObject<HTMLDivElement | null>;
  isReady: boolean;
  /** 카드를 띄울 기준 좌표. `null`이면 위치를 계산하지 않습니다. */
  position: LatLngLiteral | null;
  /** 띄울 카드의 크기(px). 컨테이너 안쪽으로 clamp하는 데 필요합니다. */
  size: { width: number; height: number };
  /** 마커와 카드 사이 여백(px). */
  gap?: number;
  /** 지도 컨테이너 가장자리에서 띄울 최소 여백(px). */
  edgePadding?: number;
  /** 마커 높이(px). 카드를 마커 위로 올리는 데 씁니다. */
  markerSize?: number;
}

/**
 * 마커 위에 띄우는 미리보기 카드의 화면 좌표를 계산합니다.
 *
 * "마커 바로 위, 가로 중앙"을 이상적인 위치로 삼되 **지도 컨테이너 경계 안쪽으로
 * 항상 clamp**합니다 — 마커가 가장자리에 있어도 카드는 지도 안에서만 뜹니다
 * (에어비앤비 패턴).
 *
 * 카카오맵 `CustomOverlay`가 아니라 일반 React 엘리먼트로 카드를 그리기 위한
 * 훅입니다. `CustomOverlay`는 LatLng 앵커 기반이라 `xAnchor`/`yAnchor` 반전만으로는
 * 화면 밖으로 나가는 경우를 다 막을 수 없었습니다.
 */
export function useMapAnchorPosition({
  mapRef,
  containerRef,
  isReady,
  position,
  size,
  gap = 16,
  edgePadding = 12,
  markerSize = 32,
}: Options) {
  const [offset, setOffset] = useState<{ left: number; top: number } | null>(
    null,
  );

  const lat = position?.lat ?? null;
  const lng = position?.lng ?? null;
  const { width, height } = size;

  useEffect(() => {
    const map = mapRef.current;
    const container = containerRef.current;

    if (!isReady || !map || !container || lat === null || lng === null) {
      setOffset(null);
      return;
    }

    // 지도 컨테이너(화면) 기준 픽셀 좌표가 필요합니다. `pointFromCoords`는
    // 오버레이 레이어 내부 좌표계라 컨테이너 크기와 비교할 수 없습니다.
    const point = map
      .getProjection()
      .containerPointFromCoords(new window.kakao.maps.LatLng(lat, lng));

    const idealLeft = point.x - width / 2;
    const idealTop = point.y - markerSize - gap - height;

    setOffset({
      left: Math.min(
        Math.max(idealLeft, edgePadding),
        container.clientWidth - width - edgePadding,
      ),
      top: Math.min(
        Math.max(idealTop, edgePadding),
        container.clientHeight - height - edgePadding,
      ),
    });
  }, [
    mapRef,
    containerRef,
    isReady,
    lat,
    lng,
    width,
    height,
    gap,
    edgePadding,
    markerSize,
  ]);

  return offset;
}
