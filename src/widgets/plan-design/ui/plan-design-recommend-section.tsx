"use client";

import { Button } from "@/shared/ui/button";

import type { TourismContentSummary } from "@/entities/tourism-content/model/types";
import { TourismContentCard } from "@/entities/tourism-content/ui/tourism-content-card";

import { WishlistButton } from "@/features/toggle-wishlist/ui/wishlist-button";

interface Props {
  title: string;
  contents: TourismContentSummary[];
  getRegionName: (content: TourismContentSummary) => string | null;
  /** "더 많은 ~ 찾아보기" 버튼 문구. */
  moreLabel: string;
  onMore: () => void;
  /** 더 가져올 페이지가 없으면 버튼 자체를 숨깁니다. */
  hasMore: boolean;
  isLoadingMore?: boolean;
  onUnauthenticatedWish?: () => void;
  onCardHover?: (contentId: string | null) => void;
  /** 카드를 누르면 지도 위에 상세 모달을 엽니다. */
  onCardClick?: (contentId: string) => void;
  /** 스크롤 중 이 구획이 화면에 보이는지 추적하기 위한 ref(지도 마커를 "지금 보이는 구획"만 그리는 데 씀). */
  sectionRef?: (element: HTMLElement | null) => void;
}

/** 추천 탭의 한 구획 — 제목 + 카드 그리드 + "더 많은 ~ 찾아보기". */
export function PlanDesignRecommendSection({
  title,
  contents,
  getRegionName,
  moreLabel,
  onMore,
  hasMore,
  isLoadingMore,
  onUnauthenticatedWish,
  onCardHover,
  onCardClick,
  sectionRef,
}: Props) {
  if (contents.length === 0) return null;

  return (
    <section ref={sectionRef} className="flex w-full flex-col gap-6 px-10 pt-2">
      <h2 className="text-heading-small text-zinc-800">{title}</h2>

      <div className="grid w-full grid-cols-2 gap-x-3 gap-y-6">
        {contents.map((content) => (
          <div
            key={content.contentId}
            onMouseEnter={() => onCardHover?.(content.contentId)}
            onMouseLeave={() => onCardHover?.(null)}
          >
            <TourismContentCard
              content={content}
              onCardClick={onCardClick}
              className="max-w-none"
              regionName={getRegionName(content)}
              wishlistSlot={
                <WishlistButton
                  contentId={content.contentId}
                  isWished={content.isWished}
                  onUnauthenticated={onUnauthenticatedWish}
                />
              }
            />
          </div>
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            size="md"
            onClick={onMore}
            disabled={isLoadingMore}
          >
            {moreLabel}
          </Button>
        </div>
      )}
    </section>
  );
}
