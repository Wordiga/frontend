"use client";

/**
 * [임시 테스트 페이지] 카카오지도 + 무한스크롤 동작 확인용.
 *
 * 확인하려는 것:
 *  1. 시군구 필터
 *  2. 필터 결과를 좌측 카드 목록으로 표시 + 무한스크롤
 *  3. 좌측 패널 화면에 "보이는" 카드만 지도에 마커로 표시
 *  4. 그 마커가 전부 들어오도록 지도 시야 자동 조정
 *
 * **데이터는 백엔드가 아니라 `map-test-mock.ts`에서 만듭니다.**
 * (TourAPI 일일 한도 소진 방지 — 실제 API로 되돌리는 방법은 `map-test-api.ts` 상단 참고)
 *
 * 동기화는 목록 → 지도 단방향입니다. (지도를 움직여도 목록은 바뀌지 않습니다)
 * 검증이 끝나면 상위 폴더(`src/app/(routes)/map-test`)를 통째로 삭제하면 됩니다.
 * 단, `shared/config/env.ts`의 `kakaoMapAppKey`와 `.env` 항목은 남겨두세요.
 */

import { useEffect, useMemo, useRef, useState } from "react";

import { cn } from "@/shared/lib/utils";

import { TourismContentCard } from "@/entities/tourism-content/ui/tourism-content-card";

import { CategoryFilter } from "./category-filter";
import { KakaoMap, type MapMarker } from "./kakao-map";
import { type MapTestCategoryId } from "./map-test-category";
import { useSigunguList, useTourismContentsInfinite } from "./map-test-queries";
import { SigunguFilter } from "./sigungu-filter";
import { useDebouncedValue } from "./use-debounced-value";
import { useVisibleContentIds } from "./use-visible-content-ids";

/** 스크롤이 멈춘 뒤 이만큼 지나야 지도를 갱신합니다. */
const MAP_SYNC_DELAY_MS = 150;
/** 목록 바닥에 이만큼 가까워지면 다음 페이지를 미리 받습니다. */
const PREFETCH_MARGIN = "200px";

export default function MapTestPage() {
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] =
    useState<MapTestCategoryId | null>(null);

  const listRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const { data: sigunguList, isPending: isSigunguPending } = useSigunguList();
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isPending,
    isError,
    error,
  } = useTourismContentsInfinite(selectedCode, selectedCategory);

  const contents = useMemo(
    () => data?.pages.flatMap((page) => page.items) ?? [],
    [data],
  );

  const { visibleIds, registerItem } = useVisibleContentIds(
    listRef,
    `${selectedCode}|${selectedCategory}`,
  );
  // 화면에 보이면서 좌표가 있는 콘텐츠만 마커로 넘깁니다.
  const liveMarkers = useMemo<MapMarker[]>(
    () =>
      contents.flatMap((content) => {
        if (!visibleIds.has(content.contentId)) return [];
        if (content.mapy == null || content.mapx == null) return [];
        return [
          {
            id: content.contentId,
            title: content.title,
            lat: Number(content.mapy),
            lng: Number(content.mapx),
          },
        ];
      }),
    [contents, visibleIds],
  );

  // 디바운스는 **최종 마커 목록**에 겁니다.
  //
  // id 집합만 디바운스하면, 필터를 바꿨을 때 `contents`는 즉시 새 목록으로 바뀌는데
  // id는 아직 이전 필터 것이라 둘의 교집합만 남습니다. 양쪽 결과에 겹치는 콘텐츠가
  // 하나뿐이면 "마커 1개" 상태가 지도에 반영되어 최대 배율로 확대돼 버립니다.
  // (실측: 12콘텐츠 · 보이는 카드 6 · 마커 1)
  const markers = useDebouncedValue(liveMarkers, MAP_SYNC_DELAY_MS);

  /** 지도에 실제로 나가 있는 콘텐츠. 카드 강조 표시를 지도와 일치시킵니다. */
  const markerIds = useMemo(
    () => new Set(markers.map((marker) => marker.id)),
    [markers],
  );

  // 무한스크롤: 좌측 패널 바닥 감지.
  useEffect(() => {
    const root = listRef.current;
    const sentinel = sentinelRef.current;
    if (!root || !sentinel || !hasNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void fetchNextPage();
        }
      },
      { root, rootMargin: PREFETCH_MARGIN },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, fetchNextPage]);

  // 필터를 바꾸면 목록 스크롤을 맨 위로 되돌립니다.
  useEffect(() => {
    listRef.current?.scrollTo({ top: 0 });
  }, [selectedCode, selectedCategory]);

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
            불러온 콘텐츠 {contents.length}개 · 화면에 보이는 카드{" "}
            {visibleIds.size}개 · 지도 마커 {markers.length}개
            {hasNextPage ? " · 다음 페이지 있음" : " · 마지막 페이지"}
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
              해당 지역에 콘텐츠가 없습니다.
            </p>
          )}

          <ul className="grid grid-cols-2 gap-4">
            {contents.map((content) => (
              <li
                key={content.contentId}
                ref={registerItem(content.contentId)}
                className={cn(
                  "rounded-2xl transition-shadow",
                  // 지도에 마커로 나가고 있는 카드를 눈으로 구분하기 위한 테스트용 표시.
                  markerIds.has(content.contentId) && "ring-2 ring-zinc-900",
                )}
              >
                <TourismContentCard content={content} />
              </li>
            ))}
          </ul>

          <div ref={sentinelRef} className="h-px w-full" />

          {isFetchingNextPage && (
            <p className="text-body-medium py-4 text-center text-zinc-500">
              다음 페이지 불러오는 중…
            </p>
          )}
        </div>
      </section>

      <section className="w-1/2 min-w-0">
        <KakaoMap markers={markers} className="h-full w-full" />
      </section>
    </div>
  );
}
