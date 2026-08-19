"use client";

/**
 * [임시 테스트 페이지] 카카오지도 + 오프셋 페이지네이션 동작 확인용.
 *
 * 무한스크롤 버전(`src/app/(routes)/map-test`)에서 가져온 것:
 *  1. 시군구 · 카테고리 필터 (그대로)
 *  2. 좌측 카드 목록 + 우측 지도, 목록 → 지도 단방향 동기화
 *  3. 마커가 전부 들어오도록 지도 시야를 자동 조정하는 로직
 *
 * 이 페이지에서 달라진 것:
 *  1. 무한스크롤 → **오프셋 페이지네이션**. 한 페이지 16개(백엔드 기본값은 20)이고,
 *     지도 마커도 "화면에 보이는 카드"가 아니라 **그 페이지의 콘텐츠 16개**와 1:1로 대응합니다.
 *     → 스크롤에 따라 마커가 바뀌지 않으므로 IntersectionObserver·디바운스가 필요 없어졌습니다.
 *  2. 지도 하단 "이 지역에서 검색" 버튼. **지금은 값만 화면에 띄웁니다.**
 *     (백엔드에 반경 검색 파라미터가 아직 없어서 실제 조회에는 쓰지 않습니다)
 *  3. 카드 ↔ 마커 호버 강조. 어느 쪽에 마우스를 올려도 같은 대상이 강조됩니다. (airbnb 참고)
 *
 * 검증이 끝나면 이 폴더(`src/app/(routes)/map-test-offset`)를 통째로 삭제하면 됩니다.
 * 단, `shared/config/env.ts`의 `kakaoMapAppKey`와 `.env` 항목은 남겨두세요.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

import { TourismContentCard } from "@/entities/tourism-content/ui/tourism-content-card";

import { CategoryFilter } from "./category-filter";
import { KakaoMap, type MapMarker } from "./kakao-map";
import { formatRadius, type MapSearchArea } from "./map-area";
import { type MapOffsetCategoryId } from "./map-offset-category";
import {
  PAGE_SIZE,
  useSigunguList,
  useTourismContentsPage,
} from "./map-offset-queries";
import { Pagination } from "./pagination";
import { SigunguFilter } from "./sigungu-filter";

export default function MapOffsetTestPage() {
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] =
    useState<MapOffsetCategoryId | null>(null);
  const [page, setPage] = useState(0);
  /** 존재가 확인된 마지막 페이지. 목록 API가 총 개수를 안 줘서 직접 기억합니다. */
  const [lastKnownPage, setLastKnownPage] = useState(0);
  /** 강조 중인 콘텐츠. 카드 호버와 마커 호버가 이 값을 공유합니다. */
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  /** "이 지역에서 검색"으로 계산된 값. 지금은 화면에 띄우기만 합니다. */
  const [searchedArea, setSearchedArea] = useState<MapSearchArea | null>(null);

  const listRef = useRef<HTMLDivElement>(null);

  // 필터가 바뀌면 페이지 관련 상태를 렌더 중에 즉시 되돌립니다.
  // (effect로 미루면 "3페이지인데 목록은 1페이지" 같은 과도기 상태가 한 프레임 새어나갑니다)
  const filterKey = `${selectedCode}|${selectedCategory}`;
  const [previousFilterKey, setPreviousFilterKey] = useState(filterKey);
  if (previousFilterKey !== filterKey) {
    setPreviousFilterKey(filterKey);
    setPage(0);
    setLastKnownPage(0);
    setHoveredId(null);
  }

  const { data: sigunguList, isPending: isSigunguPending } = useSigunguList();
  const { data, isPending, isPlaceholderData, isError, error } =
    useTourismContentsPage(selectedCode, selectedCategory, page);

  const contents = useMemo(() => data?.items ?? [], [data]);

  // 확인된 마지막 페이지를 넓혀 나갑니다. (필터가 바뀌면 위에서 0으로 되돌아갑니다)
  // placeholder(이전 페이지 데이터)로는 판단하지 않습니다 — 지금 페이지의 사실이 아닙니다.
  const observedLastPage =
    data && !isPlaceholderData ? (data.hasNext ? data.page + 1 : data.page) : 0;
  if (observedLastPage > lastKnownPage) {
    setLastKnownPage(observedLastPage);
  }

  // 페이지가 바뀌면 목록 스크롤을 맨 위로 되돌립니다.
  useEffect(() => {
    listRef.current?.scrollTo({ top: 0 });
  }, [page, filterKey]);

  // 페이지 이동으로 카드가 통째로 갈리면 mouseleave가 안 올 수 있어 강조를 같이 지웁니다.
  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    setHoveredId(null);
  };

  // 좌표가 있는 콘텐츠만 마커로 넘깁니다. (좌표는 백엔드에서 null로 올 수 있습니다)
  const markers = useMemo<MapMarker[]>(
    () =>
      contents.flatMap((content) => {
        if (content.mapy == null || content.mapx == null) return [];
        return [
          {
            id: content.contentId,
            title: content.title,
            contentTypeId: content.contentTypeId,
            lat: Number(content.mapy),
            lng: Number(content.mapx),
          },
        ];
      }),
    [contents],
  );

  const hasNext = data?.hasNext ?? false;

  return (
    <div className="flex h-[calc(100vh-4rem)] w-full">
      <section className="flex w-1/2 min-w-0 flex-col border-r border-border">
        <header className="flex shrink-0 flex-col gap-3 border-b border-border p-4">
          <div className="flex flex-wrap items-center gap-2">
            <SigunguFilter
              sigunguList={sigunguList ?? []}
              selectedCode={selectedCode}
              onSelect={setSelectedCode}
              isLoading={isSigunguPending}
            />
            <CategoryFilter
              selectedId={selectedCategory}
              onSelect={setSelectedCategory}
            />
          </div>
          <p className="text-body-small text-zinc-500">
            {page + 1}페이지 · 콘텐츠 {contents.length}개(요청 {PAGE_SIZE}개) ·
            지도 마커 {markers.length}개
            {hasNext ? " · 다음 페이지 있음" : " · 마지막 페이지"}
          </p>
        </header>

        <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto p-4">
          {isPending && (
            <p className="text-body-medium text-zinc-500">
              콘텐츠 불러오는 중…
            </p>
          )}

          {isError && (
            <p className="text-body-medium text-zinc-500">
              콘텐츠를 불러오지 못했습니다. ({String(error)})
            </p>
          )}

          {!isPending && !isError && contents.length === 0 && (
            <p className="text-body-medium text-zinc-500">
              해당 조건에 콘텐츠가 없습니다.
            </p>
          )}

          {/* 페이지 이동 중에는 이전 페이지가 잠깐 남습니다. 흐리게 해서 그 사실을 드러냅니다. */}
          <ul
            className={cn(
              "grid grid-cols-2 gap-4 transition-opacity",
              isPlaceholderData && "opacity-50",
            )}
          >
            {contents.map((content) => (
              <li
                key={content.contentId}
                onMouseEnter={() => setHoveredId(content.contentId)}
                onMouseLeave={() => setHoveredId(null)}
                className={cn(
                  "rounded-2xl transition-shadow",
                  hoveredId === content.contentId && "ring-2 ring-zinc-900",
                )}
              >
                <TourismContentCard content={content} />
              </li>
            ))}
          </ul>
        </div>

        <footer className="shrink-0 border-t border-border p-3">
          <Pagination
            page={page}
            lastKnownPage={lastKnownPage}
            onChange={handlePageChange}
            disabled={isPending || isError}
          />
        </footer>
      </section>

      <section className="relative w-1/2 min-w-0">
        <KakaoMap
          markers={markers}
          hoveredId={hoveredId}
          onMarkerHover={setHoveredId}
          onSearchArea={setSearchedArea}
          className="h-full w-full"
        />

        {/* 요구사항: 클릭 시 지도 중앙(mapx, mapy)과 반경(m)을 화면에 띄우기만 합니다. */}
        {searchedArea && (
          <div className="absolute bottom-16 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-lg border border-border bg-white px-3 py-2 shadow-md">
            <p className="text-body-small text-zinc-900">
              mapx {searchedArea.mapx.toFixed(6)} - mapy{" "}
              {searchedArea.mapy.toFixed(6)} - 반경{" "}
              {formatRadius(searchedArea.radiusM)}
            </p>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="검색 영역 값 닫기"
              onClick={() => setSearchedArea(null)}
            >
              <X />
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
