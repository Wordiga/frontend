"use client";

import { openTourismContentDetail } from "@/shared/lib/tourism-content-url";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/shared/ui/carousel";

import { useSigunguList } from "@/entities/tourism-content/api/tourism-content-queries";
import { resolveRegionName } from "@/entities/tourism-content/lib/region-name";
import type { TourismContentSummary } from "@/entities/tourism-content/model/types";
import { TourismContentCard } from "@/entities/tourism-content/ui/tourism-content-card";

import { WishlistButton } from "@/features/toggle-wishlist/ui/wishlist-button";

interface TourismContentCarouselProps {
  contents: TourismContentSummary[];
  /** 비로그인 상태에서 하트를 눌렀을 때 (예: 로그인 모달 열기) */
  onUnauthenticatedWish?: () => void;
  /** `TourismContentCard`의 같은 이름 prop 그대로 전달 (기본값 true). */
  showCost?: boolean;
}

export function TourismContentCarousel({
  contents,
  onUnauthenticatedWish,
  showCost,
}: TourismContentCarouselProps) {
  const { data: sigunguList } = useSigunguList();

  return (
    <Carousel opts={{ align: "start", slidesToScroll: 4 }} className="w-full">
      <CarouselContent>
        {contents.map((content) => (
          <CarouselItem key={content.contentId} className="basis-1/4">
            <TourismContentCard
              content={content}
              onCardClick={openTourismContentDetail}
              showCost={showCost}
              regionName={resolveRegionName(content, sigunguList ?? [])}
              wishlistSlot={
                <WishlistButton
                  contentId={content.contentId}
                  isWished={content.isWished}
                  onUnauthenticated={onUnauthenticatedWish}
                />
              }
            />
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="top-[calc(50%-30px)] bottom-auto left-0 z-10 m-0 -translate-x-5 -translate-y-1/2 shadow-lg disabled:pointer-events-none disabled:opacity-0" />
      <CarouselNext className="top-[calc(50%-30px)] right-0 bottom-auto z-10 m-0 translate-x-5 -translate-y-1/2 shadow-lg disabled:pointer-events-none disabled:opacity-0" />
    </Carousel>
  );
}
