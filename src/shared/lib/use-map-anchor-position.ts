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
  /** 마커 높이(px). 마커 아래로 뒤집을 때 마커 바닥까지 내려가는 데 씁니다. */
  markerSize?: number;
}

/**
 * 마커 위에 띄우는 미리보기 카드의 화면 좌표를 계산합니다.
 *
 * "마커 바로 위, 가로 중앙"을 이상적인 위치로 삼되, 위쪽에 다 안 들어가면
 * **마커 아래로 뒤집어** 배치합니다 — 그래야 호버한 마커 자체를 카드가 가리지
 * 않습니다. 가로는 지도 컨테이너 경계 안쪽으로 clamp합니다(에어비앤비 패턴).
 *
 * 카카오맵 `CustomOverlay`가 아니라 일반 React 엘리먼트로 카드를 그리기 위한
 * 훅입니다. `CustomOverlay`는 LatLng 앵커 기반이라 `xAnchor`/`yAnchor` 반전만으로는
 * 화면 밖으로 나가는 경우를 다 막을 수 없었습니다.
 *
 * `containerPointFromCoords`가 돌려주는 `point.y`는 (이 앱의 `CustomOverlay`
 * 생성 방식상) 마커 콘텐츠의 **중심이 아니라 윗변**과 일치합니다 — `yAnchor:0.5`를
 * 줬어도, 오버레이 컨텐츠 DOM을 빈 채로 만든 뒤 비동기로 React가 채워 넣기
 * 때문에(`use-kakao-map-markers.tsx`) 카카오가 앵커 오프셋을 계산할 때는 아직
 * 크기가 0이라 실제로는 오프셋이 적용되지 않습니다. 그래서 위/아래 배치 모두
 * `point.y`를 마커의 윗변 기준으로 계산해야 마커-카드 간격이 양쪽에서 동일하게
 * `gap`이 됩니다(전에는 위/아래에 서로 다른 오프셋을 써서, 뒤집힐 때 카드가
 * 마커에 딱 붙어버리는 버그가 있었습니다).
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

    // 마커 위쪽에 다 안 들어가면 마커 아래로 뒤집어서, 카드가 호버한 마커
    // 자체를 가리지 않게 합니다.
    const aboveTop = point.y - gap - height;
    const belowTop = point.y + markerSize + gap;
    const idealTop = aboveTop < edgePadding ? belowTop : aboveTop;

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
