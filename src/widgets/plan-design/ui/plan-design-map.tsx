"use client";

import { type ReactNode, useCallback, useMemo, useRef, useState } from "react";

// import { Search } from "lucide-react";
import { useKakaoMap } from "@/shared/lib/use-kakao-map";
import {
  type MapMarkerItem,
  useKakaoMapMarkers,
} from "@/shared/lib/use-kakao-map-markers";
import { useMapAnchorPosition } from "@/shared/lib/use-map-anchor-position";
// import { Button } from "@/shared/ui/button";
import { MapZoomControls } from "@/shared/ui/map-zoom-controls";

import type { TourismContentSummary } from "@/entities/tourism-content/model/types";

import {
  PlanDesignMapMarker,
  PlanDesignMapPreviewCard,
} from "./plan-design-map-marker";

interface Props {
  /** 현재 페이지에 보이는 콘텐츠만 전달합니다 — 지도는 그 항목만 마커로 그립니다. */
  contents: TourismContentSummary[];
  getRegionName: (content: TourismContentSummary) => string | null;
  /** 목록에서 마우스를 올린 콘텐츠. 지도 마커도 같이 강조합니다. */
  hoveredContentId?: string | null;
  onMarkerHover?: (contentId: string | null) => void;
  onMarkerClick?: (contentId: string) => void;
  /**
   * 상세 모달이 열려 있는지. `detailModalSlot`은 닫힘 애니메이션 때문에 항상
   * `<AnimatePresence>`로 감싸져 있어(내용이 없어도) truthy라 이 용도로 못 씁니다
   * — 호버 카드를 숨길지 판단하는 데는 이 플래그를 따로 씁니다.
   */
  isDetailOpen?: boolean;
  /** 지도 영역 안에 띄울 상세 모달. 지도가 자기 안쪽 여백에 배치합니다. */
  detailModalSlot?: ReactNode;
}

/** 미리보기 카드 크기 — 마커 위에 띄우면서 지도 안쪽으로 clamp하는 데 씁니다. */
const PREVIEW_CARD_SIZE = { width: 274, height: 260 };

/** 마커 hover → 카드로 마우스가 옮겨가는 동안 카드가 사라지지 않게 주는 여유 시간(ms). */
const HOVER_HIDE_DELAY = 150;

type ContentMarker = MapMarkerItem & { content: TourismContentSummary };

function toMarkers(contents: TourismContentSummary[]): ContentMarker[] {
  return contents
    .filter((content) => content.mapx != null && content.mapy != null)
    .map((content) => ({
      id: content.contentId,
      lat: content.mapy as number,
      lng: content.mapx as number,
      content,
    }));
}

export function PlanDesignMap({
  contents,
  getRegionName,
  hoveredContentId,
  onMarkerHover,
  onMarkerClick,
  isDetailOpen,
  detailModalSlot,
}: Props) {
  const { containerRef, mapRef, isReady, loadFailed, zoomBy } = useKakaoMap();
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [ownHoveredId, setOwnHoveredId] = useState<string | null>(null);

  // 마커 배열은 `useKakaoMapMarkers`의 이펙트 의존성입니다. 매 렌더 새 배열을
  // 넘기면 마커를 계속 다시 만들게 돼서 contents가 바뀔 때만 새로 계산합니다.
  const markers = useMemo(() => toMarkers(contents), [contents]);

  // 목록 hover와 지도 자체 hover 중 살아있는 쪽을 씁니다.
  const activeHoveredId = hoveredContentId ?? ownHoveredId;

  const cancelHide = useCallback(() => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
  }, []);

  const showHover = useCallback(
    (contentId: string) => {
      cancelHide();
      setOwnHoveredId(contentId);
      onMarkerHover?.(contentId);
    },
    [cancelHide, onMarkerHover],
  );

  const scheduleHide = useCallback(() => {
    cancelHide();
    hideTimeoutRef.current = setTimeout(() => {
      setOwnHoveredId(null);
      onMarkerHover?.(null);
    }, HOVER_HIDE_DELAY);
  }, [cancelHide, onMarkerHover]);

  const renderMarker = useCallback(
    ({ id, content }: ContentMarker) => (
      <PlanDesignMapMarker
        content={content}
        isHovered={activeHoveredId === id}
        isSelected={selectedId === id}
        onEnter={() => showHover(id)}
        onLeave={scheduleHide}
        onClick={() => {
          setSelectedId(id);
          onMarkerClick?.(id);
        }}
      />
    ),
    [activeHoveredId, selectedId, showHover, scheduleHide, onMarkerClick],
  );

  const { resetBounds } = useKakaoMapMarkers({
    mapRef,
    isReady,
    items: markers,
    renderMarker,
  });

  const hovered =
    markers.find((marker) => marker.id === activeHoveredId) ?? null;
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

      {hovered && previewOffset && !isDetailOpen && (
        <div
          className="absolute z-30"
          style={{ left: previewOffset.left, top: previewOffset.top }}
        >
          <PlanDesignMapPreviewCard
            content={hovered.content}
            regionName={getRegionName(hovered.content)}
            onMouseEnter={cancelHide}
            onMouseLeave={scheduleHide}
            onClick={() => onMarkerClick?.(hovered.id)}
          />
        </div>
      )}

      {/* 지도 시야 기반 검색은 목록 API에 좌표·반경 파라미터가 없어 아직 못 붙입니다.
          목업의 자리만 잡아두고 비활성으로 둡니다 → docs/checklist/team-review-pending.md T-6
          지도 버튼을 위시리스트 스타일로 통일하면서 일단 주석 처리(위 Search/Button
          import도 같이 주석). 백엔드 지원되면 되살리기.
      <Button
        type="button"
        variant="ghost"
        disabled
        title="지도 영역 검색은 백엔드 지원 후 활성화됩니다"
        className="text-body-small-bold absolute bottom-5 left-1/2 z-30 -translate-x-1/2 gap-1 rounded-full border border-zinc-200 bg-white px-4 py-2 shadow-lg hover:bg-white disabled:cursor-not-allowed disabled:text-zinc-400"
      >
        <Search className="size-4" />이 지역에서 검색
      </Button>
      */}

      {detailModalSlot}

      <MapZoomControls
        className="absolute right-5 bottom-5 z-30"
        onZoomIn={() => zoomBy(-1)}
        onZoomOut={() => zoomBy(1)}
        onReset={resetBounds}
      />
    </div>
  );
}
