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
  useCarousel,
} from "@/shared/ui/carousel"; // 캐러셀은 기능확장이 되므로 레이아웃만 동일하게 재현

import type { TourismContent } from "@/entities/tourism-content/model/types";
import { TourismContentCard } from "@/entities/tourism-content/ui/tourism-content-card";

const mockSpots: TourismContent[] = Array.from({ length: 10 }, (_, index) => ({
  id: `${index + 1}`,
  imageUrl: `https://picsum.photos/400/300?random=${index + 1}`,
  name: `관광지 ${index + 1}`,
  location: `지역 ${index + 1}`,
  category: `카테고리 ${index + 1}`,
  durationMinutes: Math.floor(Math.random() * 120) + 30,
  isWishlisted: Math.random() > 0.65,
}));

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
      className="absolute top-3 right-3 z-10 hover:bg-transparent active:scale-100"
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
  contents: TourismContent[];
}) {
  const [items, setItems] = useState(contents);

  const toggleWishlist = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isWishlisted: !item.isWishlisted } : item,
      ),
    );
  };

  return (
    <Carousel
      opts={{ align: "start", slidesToScroll: 4 }}
      className="w-full max-w-324 px-12"
    >
      <CarouselContent>
        {items.map((content) => (
          <CarouselItem key={content.id} className="basis-1/4">
            <TourismContentCard
              content={content}
              wishlistSlot={
                <DummyWishlistButton
                  isWishlisted={content.isWishlisted}
                  onToggle={() => toggleWishlist(content.id)}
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
    contents: mockSpots,
  },
};

export const No_Image: Story = {
  args: {
    contents: mockSpots.map((spot) => ({
      ...spot,
      imageUrl: null,
    })),
  },
};
