"use client";

import { useCallback, useMemo, useRef, useState } from "react";

import { openTourismContentDetail } from "@/shared/lib/tourism-content-url";
import { useKakaoMap } from "@/shared/lib/use-kakao-map";
import {
  type MapMarkerItem,
  useKakaoMapMarkers,
} from "@/shared/lib/use-kakao-map-markers";
import { useMapAnchorPosition } from "@/shared/lib/use-map-anchor-position";
import { MapZoomControls } from "@/shared/ui/map-zoom-controls";

import type { Wish } from "@/entities/wish/model/types";

import {
  WishFolderDetailMapMarker,
  WishFolderDetailMapPreviewCard,
} from "./wish-folder-detail-map-marker";

interface Props {
  /** 현재 페이지에 보이는 위시만 전달합니다 — 지도는 그 항목만 마커로 그립니다. */
  wishes: Wish[];
  folderName: string;
}

/** 미리보기 카드 크기 — 마커 위에 띄우면서 지도 안쪽으로 clamp하는 데 씁니다. */
const PREVIEW_CARD_SIZE = { width: 274, height: 260 };

/** 마커 hover → 카드로 마우스가 옮겨가는 동안 카드가 사라지지 않게 주는 여유 시간(ms). */
const HOVER_HIDE_DELAY = 150;

type WishMarker = MapMarkerItem & { wish: Wish };

function toMarkers(wishes: Wish[]): WishMarker[] {
  return wishes
    .filter((wish) => wish.mapx != null && wish.mapy != null)
    .map((wish) => ({
      id: wish.contentId,
      lat: wish.mapy as number,
      lng: wish.mapx as number,
      wish,
    }));
}

export function WishFolderDetailMap({ wishes, folderName }: Props) {
  const { containerRef, mapRef, isReady, loadFailed, zoomBy } = useKakaoMap();
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // 마커 배열은 `useKakaoMapMarkers`의 이펙트 의존성입니다. 매 렌더 새 배열을
  // 넘기면 마커를 계속 다시 만들게 돼서 wishes가 바뀔 때만 새로 계산합니다.
  const markers = useMemo(() => toMarkers(wishes), [wishes]);

  const cancelHide = useCallback(() => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
  }, []);

  const showHover = useCallback(
    (contentId: string) => {
      cancelHide();
      setHoveredId(contentId);
    },
    [cancelHide],
  );

  const scheduleHide = useCallback(() => {
    cancelHide();
    hideTimeoutRef.current = setTimeout(
      () => setHoveredId(null),
      HOVER_HIDE_DELAY,
    );
  }, [cancelHide]);

  const renderMarker = useCallback(
    ({ id, wish }: WishMarker) => (
      <WishFolderDetailMapMarker
        wish={wish}
        isHovered={hoveredId === id}
        isSelected={selectedId === id}
        onEnter={() => showHover(id)}
        onLeave={scheduleHide}
        onClick={() => {
          setSelectedId(id);
          openTourismContentDetail(id);
        }}
      />
    ),
    [hoveredId, selectedId, showHover, scheduleHide],
  );

  const { resetBounds } = useKakaoMapMarkers({
    mapRef,
    isReady,
    items: markers,
    renderMarker,
  });

  const hovered = markers.find((marker) => marker.id === hoveredId) ?? null;
  const previewOffset = useMapAnchorPosition({
    mapRef,
    containerRef,
    isReady,
    position: hovered ? { lat: hovered.lat, lng: hovered.lng } : null,
    size: PREVIEW_CARD_SIZE,
  });

  return (
    <div className="relative h-full w-full bg-zinc-100">
      <div ref={containerRef} className="h-full w-full" />

      {loadFailed && (
        <p className="text-body-small absolute inset-0 flex items-center justify-center px-6 text-center text-zinc-500">
          지도를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
        </p>
      )}

      {hovered && previewOffset && (
        <div
          className="absolute z-30"
          style={{ left: previewOffset.left, top: previewOffset.top }}
        >
          <WishFolderDetailMapPreviewCard
            wish={hovered.wish}
            folderName={folderName}
            onMouseEnter={cancelHide}
            onMouseLeave={scheduleHide}
            onClick={() => {
              setSelectedId(hovered.id);
              openTourismContentDetail(hovered.id);
            }}
          />
        </div>
      )}

      <MapZoomControls
        className="absolute right-5 bottom-5 z-30"
        onZoomIn={() => zoomBy(-1)}
        onZoomOut={() => zoomBy(1)}
        onReset={resetBounds}
      />
    </div>
  );
}
