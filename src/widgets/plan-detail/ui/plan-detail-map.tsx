"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

import { useKakaoMap } from "@/shared/lib/use-kakao-map";
import {
  type MapMarkerItem,
  useKakaoMapMarkers,
} from "@/shared/lib/use-kakao-map-markers";
import { useMapAnchorPosition } from "@/shared/lib/use-map-anchor-position";
import { Button } from "@/shared/ui/button";
import { MapZoomControls } from "@/shared/ui/map-zoom-controls";

import type { PlanDay } from "@/entities/plan/model/types";

import {
  PlanDetailMapMarker,
  PlanDetailMapPreviewCard,
} from "./plan-detail-map-marker";

interface ContentMarker extends MapMarkerItem {
  /** 표시 번호 — 처음 등장한 일자의 순서를 그대로 씁니다. */
  label: number;
  /** 이 콘텐츠가 포함된 일자 번호들(같은 숙소가 여러 일자에 반복 배치될 수 있음). */
  dayNumbers: number[];
  title: string;
  addr1: string | null;
  contentTypeId: string | null;
  thumbnailUrl: string | null;
}

/** 마커 크기(px) — 호버 카드 위치 계산이 마커를 가리지 않게 하는 데 씁니다. */
const MARKER_SIZE = 24;

/** 미리보기 카드 크기 — 마커 위(또는 아래)에 띄우면서 지도 안쪽으로 clamp하는 데 씁니다. */
const PREVIEW_CARD_SIZE = { width: 274, height: 260 };

/** 마커 hover → 카드로 마우스가 옮겨가는 동안 카드가 사라지지 않게 주는 여유 시간(ms). */
const HOVER_HIDE_DELAY = 150;

/** 좌표별로 마커 하나만 그립니다 — 같은 장소가 여러 일자에 나와도 지도엔 한 번만 표시. */
function toMarkers(days: PlanDay[]): ContentMarker[] {
  const markers = new Map<string, ContentMarker>();

  for (const day of days) {
    for (const content of day.contents) {
      if (content.mapx == null || content.mapy == null) continue;

      const existing = markers.get(content.contentId);
      if (existing) {
        if (!existing.dayNumbers.includes(day.dayNumber)) {
          existing.dayNumbers.push(day.dayNumber);
        }
        continue;
      }

      markers.set(content.contentId, {
        id: content.contentId,
        lat: content.mapy,
        lng: content.mapx,
        label: content.sequence,
        dayNumbers: [day.dayNumber],
        title: content.title,
        addr1: content.addr1,
        contentTypeId: content.contentTypeId,
        thumbnailUrl: content.thumbnailUrl,
      });
    }
  }

  return [...markers.values()];
}

interface Props {
  days: PlanDay[];
  /** 스크롤로 포커싱된 일자(Figma "스크롤 시 N일차로 포커싱"). 없으면 강조 없이 전체를 동일하게 보여줍니다. */
  activeDayNumber?: number;
}

/**
 * 지도 영역. 포커싱된 일자의 장소만 진하게 강조하고 점선 경로로 잇고,
 * 나머지 일자 마커는 흐리게 표시합니다(Figma node-id=2008-17197/-17658/-18114).
 * 사용자가 드래그로 지도를 움직이면 "지도 되돌리기" 버튼을 보여줍니다(node-id=2008-18575).
 *
 * ⚠️ **Figma와 다른 점**: 목업은 일자가 바뀔 때마다 그 일자 범위로 지도가 좁게
 * 줌인합니다. 카카오맵 `CustomOverlay`로 직접 구현해보니, 좁게 줌인하면 **현재
 * 화면 범위 밖에 있는 다른 일자의 마커가 DOM에서 사라져 버립니다**(다시 넓게
 * 돌아가도 재생성되지 않음 — 실제로 겪은 문제, 여러 지역에 걸친 다일정에서
 * 재현됨). 다른 일자 마커를 "흐리게" 계속 보여주는 요구사항과 정면으로 부딪혀서,
 * 줌은 **항상 전체 마커가 들어오는 범위로 고정**하고 포커싱은 마커 색(진하게/
 * 흐리게)과 점선 경로만으로 표현하는 쪽으로 절충했습니다.
 */
export function PlanDetailMap({ days, activeDayNumber }: Props) {
  const { containerRef, mapRef, isReady, loadFailed, zoomBy } = useKakaoMap();
  const markers = useMemo(() => toMarkers(days), [days]);
  const polylineRef = useRef<kakao.maps.Polyline | null>(null);
  const isProgrammaticMoveRef = useRef(false);
  const [showReturnButton, setShowReturnButton] = useState(false);
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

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
    ({ id, label, dayNumbers }: ContentMarker) => {
      const isActive =
        activeDayNumber === undefined || dayNumbers.includes(activeDayNumber);

      return (
        <PlanDetailMapMarker
          label={label}
          isActive={isActive}
          isHovered={hoveredId === id}
          onEnter={() => showHover(id)}
          onLeave={scheduleHide}
        />
      );
    },
    [activeDayNumber, hoveredId, showHover, scheduleHide],
  );

  useKakaoMapMarkers({
    mapRef,
    isReady,
    items: markers,
    renderMarker,
    autoFitBounds: false,
  });

  const hovered = markers.find((marker) => marker.id === hoveredId) ?? null;
  const previewOffset = useMapAnchorPosition({
    mapRef,
    containerRef,
    isReady,
    position: hovered ? { lat: hovered.lat, lng: hovered.lng } : null,
    size: PREVIEW_CARD_SIZE,
    markerSize: MARKER_SIZE,
  });

  /** 전체 마커가 들어오는 범위로 지도를 맞춥니다. "지도 되돌리기" 버튼도 이 함수로 되돌립니다. */
  const fitToAllMarkers = useCallback(() => {
    const map = mapRef.current;
    if (!map || !isReady || markers.length === 0) return;

    const kakaoMaps = window.kakao.maps;
    const bounds = new kakaoMaps.LatLngBounds();
    markers.forEach((marker) =>
      bounds.extend(new kakaoMaps.LatLng(marker.lat, marker.lng)),
    );

    isProgrammaticMoveRef.current = true;
    map.setBounds(bounds, 64);
    setShowReturnButton(false);
    // kakao의 'idle' 이벤트로도 플래그를 되돌리지만(아래 이펙트), 범위가 이미
    // 같은 위치라 이동이 없어 'idle'이 안 터지는 경우를 대비한 안전망입니다.
    setTimeout(() => {
      isProgrammaticMoveRef.current = false;
    }, 300);
  }, [markers, isReady, mapRef]);

  useEffect(fitToAllMarkers, [fitToAllMarkers]);

  // 포커싱된 일자의 경로를 점선으로 잇습니다(지도 범위는 그대로, 위 설명 참고).
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isReady) return;

    const kakaoMaps = window.kakao.maps;
    const activeDay =
      days.find((day) => day.dayNumber === activeDayNumber) ?? days[0];
    const points = (activeDay?.contents ?? [])
      .filter((content) => content.mapx != null && content.mapy != null)
      .map(
        (content) =>
          new kakaoMaps.LatLng(content.mapy as number, content.mapx as number),
      );

    polylineRef.current?.setMap(null);
    polylineRef.current =
      points.length > 1
        ? new kakaoMaps.Polyline({
            path: points,
            strokeWeight: 2,
            strokeColor: "#18181b",
            strokeOpacity: 0.5,
            strokeStyle: "shortdash",
          })
        : null;
    polylineRef.current?.setMap(map);

    return () => polylineRef.current?.setMap(null);
  }, [days, activeDayNumber, isReady, mapRef]);

  // 사용자가 드래그로 지도를 움직이면(우리가 만든 이동이 아니면) 되돌리기 버튼을 띄웁니다.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isReady) return;

    const kakaoMaps = window.kakao.maps;
    const handleDragStart = () => {
      if (!isProgrammaticMoveRef.current) setShowReturnButton(true);
    };
    const handleIdle = () => {
      isProgrammaticMoveRef.current = false;
    };

    kakaoMaps.event.addListener(map, "dragstart", handleDragStart);
    kakaoMaps.event.addListener(map, "idle", handleIdle);

    return () => {
      kakaoMaps.event.removeListener(map, "dragstart", handleDragStart);
      kakaoMaps.event.removeListener(map, "idle", handleIdle);
    };
  }, [isReady, mapRef]);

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
          <PlanDetailMapPreviewCard
            title={hovered.title}
            addr1={hovered.addr1}
            contentTypeId={hovered.contentTypeId}
            thumbnailUrl={hovered.thumbnailUrl}
            onMouseEnter={cancelHide}
            onMouseLeave={scheduleHide}
          />
        </div>
      )}

      {showReturnButton && (
        <Button
          type="button"
          variant="ghost"
          onClick={fitToAllMarkers}
          className="text-body-small-bold absolute bottom-5 left-5 z-30 gap-1.5 rounded-full border border-zinc-200 bg-white px-4 py-2 shadow-lg hover:bg-white"
        >
          <RotateCcw className="size-4" />
          지도 되돌리기
        </Button>
      )}

      <MapZoomControls
        className="absolute right-5 bottom-5 z-30"
        onZoomIn={() => zoomBy(-1)}
        onZoomOut={() => zoomBy(1)}
      />
    </div>
  );
}
