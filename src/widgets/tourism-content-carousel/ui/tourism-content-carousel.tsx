"use client";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  useCarousel,
} from "@/shared/ui/carousel";

import type { TourismContent } from "@/entities/tourism-content/model/types";
import { TourismContentCard } from "@/entities/tourism-content/ui/tourism-content-card";

import { WishlistButton } from "@/features/toggle-wishlist/ui/wishlist-button";

interface TourismContentCarouselProps {
  contents: TourismContent[];
}

export function TourismContentCarousel({
  contents,
}: TourismContentCarouselProps) {
  // 추후 카드 클릭 시 상세 페이지 이동 로직 추가
  return (
    <Carousel opts={{ align: "start", slidesToScroll: 4 }} className="w-full">
      <CarouselContent>
        {contents.map((content) => (
          <CarouselItem key={content.id}>
            <TourismContentCard
              content={content}
              wishlistSlot={
                <WishlistButton
                  spotId={content.id}
                  isWishlisted={content.isWishlisted}
                />
              }
            />
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  );
}
