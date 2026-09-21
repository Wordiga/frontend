import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import Heart_False from "@/shared/assets/icons/toggle/heart_false.svg?react";
import Heart_True from "@/shared/assets/icons/toggle/heart_true.svg?react";
import { Button } from "@/shared/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/shared/ui/carousel"; // 캐러셀은 기능확장이 되므로 레이아웃만 동일하게 재현

import type { TourismContentSummary } from "@/entities/tourism-content/model/types";
import { TourismContentCard } from "@/entities/tourism-content/ui/tourism-content-card";

const mockContents: TourismContentSummary[] = Array.from(
  { length: 10 },
  (_, index) => ({
    contentId: `${index + 1}`,
    contentTypeId: "12",
    title: `관광지 ${index + 1}`,
    addr1: `충청남도 아산시 ${index + 1}로`,
    firstImage: `https://picsum.photos/400/300?random=${index + 1}`,
    lDongSignguCd: "200",
    mapx: 126.9891281,
    mapy: 36.8051452,
    categoryName: "관광지",
    theme: { code: "ATTRACTION_EXPERIENCE", name: "관광지/체험" },
    category: { code: "HS", name: "역사관광" },
    recommendationScore: 90 - index,
    satisfaction: null,
    satisfactionScore: null,
    isWished: false,
    estimatedCost: 0,
    cost: null,
  }),
);

function DummyWishlistButton({
  isWishlisted,
  onToggle,
}: {
  isWishlisted?: boolean;
  onToggle: () => void;
}) {
  return (
    <Button
      variant="ghost"
      size="icon-md"
      className="hover:bg-transparent active:scale-100"
      onClick={(event) => {
        event.stopPropagation();
        onToggle();
      }}
    >
      {isWishlisted ? (
        <Heart_True className="color-keep size-6" />
      ) : (
        <Heart_False className="color-keep size-6" />
      )}
    </Button>
  );
}

function TourismContentCarouselPreview({
  contents,
}: {
  contents: TourismContentSummary[];
}) {
  const [wishlisted, setWishlisted] = useState<Record<string, boolean>>({});

  const toggleWishlist = (contentId: string) => {
    setWishlisted((prev) => ({ ...prev, [contentId]: !prev[contentId] }));
  };

  return (
    <Carousel
      opts={{ align: "start", slidesToScroll: 4 }}
      className="w-full max-w-324 px-12"
    >
      <CarouselContent>
        {contents.map((content) => (
          <CarouselItem key={content.contentId} className="basis-1/4">
            <TourismContentCard
              content={content}
              wishlistSlot={
                <DummyWishlistButton
                  isWishlisted={wishlisted[content.contentId]}
                  onToggle={() => toggleWishlist(content.contentId)}
                />
              }
            />
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="top-[calc(50%-42px)] bottom-auto left-0 z-10 m-0 translate-x-7 -translate-y-1/2 shadow-lg disabled:pointer-events-none disabled:opacity-0" />
      <CarouselNext className="top-[calc(50%-42px)] right-0 bottom-auto z-10 m-0 -translate-x-7 -translate-y-1/2 shadow-lg disabled:pointer-events-none disabled:opacity-0" />
    </Carousel>
  );
}

const meta: Meta<typeof TourismContentCarouselPreview> = {
  title: "ui/TourismContentCarousel",
  component: TourismContentCarouselPreview,
  parameters: {
    layout: "padded",
  },
};

export default meta;

type Story = StoryObj<typeof TourismContentCarouselPreview>;

export const Default: Story = {
  args: {
    contents: mockContents,
  },
};

export const No_Image: Story = {
  args: {
    contents: mockContents.map((content) => ({
      ...content,
      firstImage: null,
    })),
  },
};
