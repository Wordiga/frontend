"use client";

import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { getApiErrorMessage } from "@/shared/api/api-error";
import { cn } from "@/shared/lib/utils";

import { useTourismContentDetail } from "@/entities/tourism-content/api/tourism-content-queries";
import { getDetailGalleryImages } from "@/entities/tourism-content/lib/detail-gallery-images";
import { buildDetailRows } from "@/entities/tourism-content/lib/intro-display";
import { buildRoomCards } from "@/entities/tourism-content/lib/room-display";
import { TourismContentDetailInfo } from "@/entities/tourism-content/ui/tourism-content-detail-info";
import { TourismContentGalleryGrid } from "@/entities/tourism-content/ui/tourism-content-gallery-grid";
import { TourismContentRoomList } from "@/entities/tourism-content/ui/tourism-content-room-list";

import { TourismContentDetailHeader } from "./tourism-content-detail-header";

/** 전역 `MainHeader`(`sticky top-0 h-16`) 높이. */
const MAIN_HEADER_HEIGHT = 64;
/** 사이드바가 콘텐츠 헤더 아래로 유지해야 하는 거리. */
const SEARCH_CARD_HEADER_GAP = 24;
/** 사이드바(정확히는 그 행)와 연관 콘텐츠 섹션 사이 거리. */
const RELATED_CONTENT_GAP = 48;

interface TourismContentDetailSectionProps {
  contentId: string;
  /** 우측 사이드바 콘텐츠 (`widgets/workshop-search-bar`의 `WorkshopSearchCard`).
   *  같은 레이어(widgets) 형제 슬라이스를 이 위젯이 직접 import할 수 없어
   *  app 레이어에서 조립해 주입받습니다 (`widgets/main-header`의 searchSlot과 동일 패턴). */
  searchCardSlot: ReactNode;
  /** 하단 "이런 관광지는 어때요?" 영역 (`widgets/tourism-content-carousel`).
   *  이유는 searchCardSlot과 동일합니다. */
  relatedContentSlot?: ReactNode;
  onUnauthenticatedWish?: () => void;
}

function DetailSkeleton() {
  return (
    <div
      className="flex w-full max-w-324 flex-col gap-6 px-12 py-10"
      aria-hidden
    >
      <div className="flex flex-col gap-2">
        <div className="h-5 w-40 animate-pulse rounded bg-zinc-100" />
        <div className="h-9 w-64 animate-pulse rounded bg-zinc-100" />
      </div>
      <div className="h-92 w-full animate-pulse rounded-2xl bg-zinc-100" />
      <div className="flex gap-10">
        <div className="flex flex-1 flex-col gap-3">
          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              className="h-6 w-full animate-pulse rounded bg-zinc-100"
            />
          ))}
        </div>
        <div className="h-78 w-[340px] shrink-0 animate-pulse rounded-2xl bg-zinc-100" />
      </div>
    </div>
  );
}

export function TourismContentDetailSection({
  contentId,
  searchCardSlot,
  relatedContentSlot,
  onUnauthenticatedWish,
}: TourismContentDetailSectionProps) {
  const { data, isPending, isError, error } =
    useTourismContentDetail(contentId);

  // 콘텐츠 헤더가 sticky로 화면 상단에 고정되는데 제목 줄바꿈에 따라 높이가
  // 달라지므로, 실제 렌더된 높이를 측정해 사이드바의 sticky top에 반영한다.
  const headerRef = useRef<HTMLDivElement>(null);
  const [headerHeight, setHeaderHeight] = useState(0);

  // 전역 헤더(64px)만큼 스크롤을 넘기면 콘텐츠 헤더를 접는다.
  //
  // 원래 `useInView`(IntersectionObserver) 기반 센티널로 구현했었는데,
  // 실제로 스크롤해도 값이 갱신되지 않는 문제가 있었다 — 디버그 배지를 띄워
  // 직접 확인해보니 `useInView`가 최초 관찰 결과(마운트 시점) 이후로는
  // 스크롤로 인한 변화를 전혀 반영하지 못했다(IntersectionObserver의 최초
  // 콜백은 오지만, 이후 지속적인 관찰이 응답하지 않는 상태). 원인을 더
  // 파고들기보다, 이 화면엔 스크롤 위치만 있으면 충분해서 rAF로 스로틀한
  // 일반 스크롤 리스너로 바꿨다 — 옵저버 계열 API에 기대지 않아 더 견고하다.
  const [isHeaderCollapsed, setIsHeaderCollapsed] = useState(false);

  useEffect(() => {
    let rafId: number | null = null;

    const checkScroll = () => {
      rafId = null;
      setIsHeaderCollapsed(window.scrollY > MAIN_HEADER_HEIGHT);
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(checkScroll);
    };

    checkScroll(); // 새로고침으로 이미 스크롤된 상태로 열렸을 수도 있어 초기값도 확인한다.
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  useLayoutEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    // ResizeObserver의 최초 콜백은 비동기로 오므로, 첫 페인트부터 값이 맞도록
    // 동기 측정값을 먼저 반영해 둔다. 이후 제목 줄바꿈 등으로 높이가 바뀌면
    // observer가 갱신한다.
    setHeaderHeight(el.getBoundingClientRect().height);

    const observer = new ResizeObserver(([entry]) => {
      setHeaderHeight(entry.contentRect.height);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [isPending, isError]);

  if (isPending) {
    return <DetailSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="flex w-full max-w-324 flex-col items-center px-12 py-24">
        <p className="text-body-medium text-zinc-500">
          {getApiErrorMessage(
            error,
            "콘텐츠를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
          )}
        </p>
      </div>
    );
  }

  const { common, images, isWished } = data;
  const detailRows = buildDetailRows(common.contentTypeId, data.intro, common);
  const roomCards = buildRoomCards(common.contentTypeId, data.details);

  return (
    <div className="flex w-full flex-col items-center">
      {/* 화면 상단(전역 헤더 바로 아래)에 고정. z-30으로 전역 헤더(z-40)보다는
          아래, 스크롤되는 본문보다는 위에 둔다. */}
      <div
        ref={headerRef}
        className="sticky top-16 z-30 flex w-full justify-center bg-white"
      >
        <div className="w-full max-w-324 px-12 py-4">
          <TourismContentDetailHeader
            // 콘텐츠가 바뀌어도 이 컴포넌트가 리마운트되지 않으면 위시
            // 로컬 상태(`initialWished`)가 이전 콘텐츠 값에 머무릅니다 —
            // contentId로 강제 리마운트해 항상 새 초기값을 받게 합니다.
            key={common.contentId}
            common={common}
            initialWished={isWished ?? false}
            onUnauthenticatedWish={onUnauthenticatedWish}
            collapsed={isHeaderCollapsed}
          />
        </div>
      </div>

      <div
        className={cn(
          "flex w-full max-w-324 flex-col gap-6 px-12 pt-2",
          !relatedContentSlot && "pb-24",
        )}
      >
        <TourismContentGalleryGrid
          images={getDetailGalleryImages(common, images, common.title)}
          title={common.title}
          size="lg"
        />

        <div className="flex w-full items-start gap-10">
          <div className="min-w-0 flex-1">
            <TourismContentDetailInfo rows={detailRows} />

            <TourismContentRoomList rooms={roomCards} />

            {common.overview && (
              <div className="flex flex-col gap-2 border-t border-zinc-100 pt-4">
                <p className="text-body-large-bold text-zinc-800">상세 정보</p>
                <p className="text-body-medium whitespace-pre-line text-zinc-800">
                  {common.overview}
                </p>
              </div>
            )}
          </div>

          {/* 상세 정보 문단까지만 함께 스크롤되도록 이 행 안에서만 sticky를 건다.
              "이런 관광지는 어때요?" 섹션은 이 행의 형제라 자동으로 일반 스크롤된다. */}
          <div
            className="sticky w-[340px] shrink-0 self-start"
            style={{
              top: MAIN_HEADER_HEIGHT + headerHeight + SEARCH_CARD_HEADER_GAP,
            }}
          >
            {searchCardSlot}
          </div>
        </div>
      </div>

      {relatedContentSlot && (
        <div
          className="w-full max-w-324 px-12 pb-24"
          style={{ marginTop: RELATED_CONTENT_GAP }}
        >
          {relatedContentSlot}
        </div>
      )}
    </div>
  );
}
